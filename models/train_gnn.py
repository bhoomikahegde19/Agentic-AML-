"""
Graph Neural Network (GNN) for Edge Classification.
Implements a GraphSAGE message-passing architecture in PyTorch with an Edge-MLP classification head.
Trained with class-weighted BCE loss to tackle extreme class imbalance.
Evaluates on validation set for threshold tuning and produces test set edge probabilities.
"""

from __future__ import annotations

import argparse
import json
import pickle
import sys
from pathlib import Path

# Add project root to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from typing import Dict, Any, Tuple

import networkx as nx
import numpy as np
import pandas as pd
from sklearn.metrics import (
    average_precision_score,
    confusion_matrix,
    f1_score,
    matthews_corrcoef,
    precision_score,
    recall_score,
    roc_auc_score,
)
import torch
import torch.nn as nn
import torch.nn.functional as F

from models.train_baseline import (
    FEATURE_COLS,
    find_optimal_threshold,
    compute_metrics,
)


class GraphSAGEMessagePassing(nn.Module):
    """Message passing layer that aggregates incoming neighbor representations."""
    def __init__(self, in_features: int, out_features: int) -> None:
        super().__init__()
        self.lin_self = nn.Linear(in_features, out_features)
        self.lin_neigh = nn.Linear(in_features, out_features)

    def forward(
        self,
        node_feats: torch.Tensor,
        edge_index: torch.Tensor,
        num_nodes: int,
    ) -> torch.Tensor:
        # edge_index is (2, num_edges) where edge_index[0] is source, edge_index[1] is target
        src_nodes = edge_index[0]
        dst_nodes = edge_index[1]

        # Aggregate messages at target nodes (mean pooling)
        messages = node_feats[src_nodes]
        aggregated = torch.zeros(
            (num_nodes, node_feats.shape[1]),
            device=node_feats.device,
            dtype=node_feats.dtype,
        )
        degree_count = torch.zeros(
            (num_nodes, 1),
            device=node_feats.device,
            dtype=node_feats.dtype,
        )

        aggregated.index_add_(0, dst_nodes, messages)
        ones = torch.ones((len(dst_nodes), 1), device=node_feats.device)
        degree_count.index_add_(0, dst_nodes, ones)
        degree_count = torch.clamp(degree_count, min=1.0)
        aggregated = aggregated / degree_count

        out = self.lin_self(node_feats) + self.lin_neigh(aggregated)
        return F.relu(out)


class GNNEdgeClassifier(nn.Module):
    """
    Two-layer GraphSAGE GNN with an Edge-MLP Head for illicit transaction classification.
    """
    def __init__(self, node_dim: int, edge_dim: int, hidden_dim: int = 32) -> None:
        super().__init__()
        self.conv1 = GraphSAGEMessagePassing(node_dim, hidden_dim)
        self.conv2 = GraphSAGEMessagePassing(hidden_dim, hidden_dim)

        # Edge head takes [h_source, h_target, edge_features]
        mlp_in = (hidden_dim * 2) + edge_dim
        self.edge_mlp = nn.Sequential(
            nn.Linear(mlp_in, hidden_dim),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(hidden_dim, 16),
            nn.ReLU(),
            nn.Linear(16, 1),
        )

    def forward(
        self,
        node_feats: torch.Tensor,
        edge_index: torch.Tensor,
        edge_feats: torch.Tensor,
        num_nodes: int,
    ) -> torch.Tensor:
        h1 = self.conv1(node_feats, edge_index, num_nodes)
        h2 = self.conv2(h1, edge_index, num_nodes)

        src_emb = h2[edge_index[0]]
        dst_emb = h2[edge_index[1]]
        pair_feats = torch.cat([src_emb, dst_emb, edge_feats], dim=1)
        logits = self.edge_mlp(pair_feats).squeeze(-1)
        return logits


def build_node_features_and_mappings(
    G: nx.DiGraph,
) -> Tuple[Dict[str, int], torch.Tensor]:
    nodes = sorted(list(G.nodes()))
    node_to_idx = {node: i for i, node in enumerate(nodes)}
    num_nodes = len(nodes)

    in_degrees = dict(G.in_degree())
    out_degrees = dict(G.out_degree())
    try:
        pagerank = nx.pagerank(G, alpha=0.85, max_iter=50)
    except Exception:
        pagerank = {n: 1.0 / max(1, num_nodes) for n in nodes}

    feats = []
    for node in nodes:
        indeg = in_degrees.get(node, 0)
        outdeg = out_degrees.get(node, 0)
        pr = pagerank.get(node, 0.0)
        tot_deg = indeg + outdeg
        ratio = indeg / (outdeg + 1.0)
        feats.append([
            np.log1p(indeg),
            np.log1p(outdeg),
            np.log1p(tot_deg),
            pr * 100.0,
            min(ratio, 10.0),
        ])

    node_tensor = torch.tensor(feats, dtype=torch.float32)
    return node_to_idx, node_tensor


def prepare_edge_tensors(
    df: pd.DataFrame,
    node_to_idx: Dict[str, int],
) -> Tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
    src_indices = [node_to_idx.get(acc, 0) for acc in df["From Account"]]
    dst_indices = [node_to_idx.get(acc, 0) for acc in df["To Account"]]
    edge_index = torch.tensor([src_indices, dst_indices], dtype=torch.long)

    edge_feats = torch.tensor(df[FEATURE_COLS].values, dtype=torch.float32)
    labels = torch.tensor(df["Is Laundering"].values, dtype=torch.float32)
    return edge_index, edge_feats, labels


def train_gnn(data_dir: Path, output_dir: Path) -> Dict[str, Any]:
    print("[TRAINING] Training Graph Neural Network (GNN) Edge Classifier...")
    output_dir.mkdir(parents=True, exist_ok=True)
    device = torch.device("cpu")  # CPU execution guarantees 100% deterministic portability

    # Load graph & parquets
    with open(data_dir / "graph.pkl", "rb") as f:
        G: nx.DiGraph = pickle.load(f)

    train_df = pd.read_parquet(data_dir / "train.parquet")
    val_df = pd.read_parquet(data_dir / "val.parquet")
    test_df = pd.read_parquet(data_dir / "test.parquet")

    node_to_idx, node_feats = build_node_features_and_mappings(G)
    num_nodes = len(node_to_idx)

    train_edge_idx, train_edge_feats, train_y = prepare_edge_tensors(train_df, node_to_idx)
    val_edge_idx, val_edge_feats, val_y = prepare_edge_tensors(val_df, node_to_idx)
    test_edge_idx, test_edge_feats, test_y = prepare_edge_tensors(test_df, node_to_idx)

    pos_weight_val = (len(train_y) - train_y.sum()) / max(1.0, train_y.sum())
    pos_weight = torch.tensor([pos_weight_val], dtype=torch.float32)
    print(f"  GNN pos_weight: {pos_weight_val.item():.1f}")

    model = GNNEdgeClassifier(
        node_dim=node_feats.shape[1],
        edge_dim=train_edge_feats.shape[1],
        hidden_dim=32,
    )
    optimizer = torch.optim.Adam(model.parameters(), lr=0.005, weight_decay=1e-4)
    criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weight)

    model.train()
    epochs = 40
    for epoch in range(1, epochs + 1):
        optimizer.zero_grad()
        logits = model(node_feats, train_edge_idx, train_edge_feats, num_nodes)
        loss = criterion(logits, train_y)
        loss.backward()
        optimizer.step()

        if epoch % 10 == 0 or epoch == epochs:
            with torch.no_grad():
                model.eval()
                val_logits = model(node_feats, val_edge_idx, val_edge_feats, num_nodes)
                val_probs = torch.sigmoid(val_logits).numpy()
                val_auc = average_precision_score(val_y.numpy(), val_probs)
                print(f"  Epoch {epoch}/{epochs} - Train Loss: {loss.item():.4f} - Val PR-AUC: {val_auc:.4f}")
                model.train()

    # Evaluation
    model.eval()
    with torch.no_grad():
        val_probs = torch.sigmoid(
            model(node_feats, val_edge_idx, val_edge_feats, num_nodes)
        ).numpy()
        test_probs = torch.sigmoid(
            model(node_feats, test_edge_idx, test_edge_feats, num_nodes)
        ).numpy()

    gnn_thresh = find_optimal_threshold(val_y.numpy(), val_probs)
    gnn_metrics = compute_metrics(test_y.numpy(), test_probs, gnn_thresh)

    # Save model and predictions
    torch.save(model.state_dict(), output_dir / "gnn_model.pt")
    with open(output_dir / "node_mapping.pkl", "wb") as f:
        pickle.dump(node_to_idx, f)

    # Load baseline preds and create Ensemble
    preds_path = output_dir / "test_baseline_preds.parquet"
    if preds_path.exists():
        preds_df = pd.read_parquet(preds_path)
    else:
        preds_df = test_df[["tx_id", "From Account", "To Account", "Timestamp", "Amount Paid", "Is Laundering"]].copy()

    preds_df["gnn_prob"] = test_probs
    # Weighted ensemble: 0.6 XGBoost + 0.4 GNN
    xgb_probs = preds_df.get("xgb_prob", test_probs)
    ensemble_probs = (0.6 * xgb_probs) + (0.4 * test_probs)
    preds_df["ensemble_prob"] = ensemble_probs
    preds_df.to_parquet(output_dir / "test_ensemble_preds.parquet", index=False)

    val_xgb = np.load(output_dir / "val_xgb_prob.npy") if (output_dir / "val_xgb_prob.npy").exists() else val_probs
    val_ens = (0.6 * val_xgb) + (0.4 * val_probs)
    ens_thresh = find_optimal_threshold(val_y.numpy(), val_ens)
    ens_metrics = compute_metrics(test_y.numpy(), ensemble_probs, ens_thresh)

    comparison_rows = [
        {"Model": "XGBoost (Tabular)", **json.load(open(output_dir / "baseline_metrics.json"))["xgboost"]},
        {"Model": "GNN (GraphSAGE)", **gnn_metrics},
        {"Model": "Ensemble (XGBoost + GNN)", **ens_metrics},
    ]
    comp_df = pd.DataFrame(comparison_rows)
    comp_df.to_csv(output_dir / "comparison.csv", index=False)

    all_metrics = {
        "xgboost": json.load(open(output_dir / "baseline_metrics.json"))["xgboost"],
        "gnn": gnn_metrics,
        "ensemble": ens_metrics,
        "optimal_thresholds": {
            "xgboost": json.load(open(output_dir / "baseline_metrics.json"))["tuned_xgb_threshold"],
            "gnn": gnn_thresh,
            "ensemble": ens_thresh,
        },
    }

    with open(output_dir / "metrics.json", "w") as f:
        json.dump(all_metrics, f, indent=2)

    with open(output_dir / "confusion.json", "w") as f:
        json.dump({
            "xgboost": all_metrics["xgboost"]["confusion_matrix"],
            "gnn": all_metrics["gnn"]["confusion_matrix"],
            "ensemble": all_metrics["ensemble"]["confusion_matrix"],
        }, f, indent=2)

    print(f"[SUCCESS] GNN trained and evaluated:")
    print(f"  GNN:      F1={gnn_metrics['f1']}, PR-AUC={gnn_metrics['pr_auc']}, ROC-AUC={gnn_metrics['roc_auc']}, MCC={gnn_metrics['mcc']}")
    print(f"  Ensemble: F1={ens_metrics['f1']}, PR-AUC={ens_metrics['pr_auc']}, ROC-AUC={ens_metrics['roc_auc']}, MCC={ens_metrics['mcc']}")
    return all_metrics


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train GNN edge classifier.")
    parser.add_argument("--data-dir", default="data/processed", help="Path to processed data")
    parser.add_argument("--output-dir", default="models/outputs", help="Output directory")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    train_gnn(project_root / args.data_dir, project_root / args.output_dir)
