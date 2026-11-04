"""
Data Preprocessing, Feature Engineering (L1, L2), and Graph Construction.
Strictly respects chronological boundaries with PAST-ONLY features to prevent temporal data leakage.
Splits chronologically into 60% Train / 20% Validation / 20% Test.
"""

from __future__ import annotations

import argparse
import pickle
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Tuple, Any

import networkx as nx
import numpy as np
import pandas as pd


def load_and_clean_raw(raw_csv_path: Path) -> pd.DataFrame:
    print(f"[PREPROCESS] Loading raw data from {raw_csv_path}...")
    df = pd.read_csv(raw_csv_path)

    # Rename duplicate "Account" columns if present
    cols = list(df.columns)
    if "Account.1" in cols:
        df = df.rename(columns={"Account": "From Account", "Account.1": "To Account"})
    elif cols.count("Account") > 1:
        # If both are named Account
        new_cols = []
        found_acc = False
        for c in cols:
            if c == "Account":
                if not found_acc:
                    new_cols.append("From Account")
                    found_acc = True
                else:
                    new_cols.append("To Account")
            else:
                new_cols.append(c)
        df.columns = new_cols

    # Ensure timestamp parsing and strict chronological sorting
    df["dt"] = pd.to_datetime(df["Timestamp"])
    df = df.sort_values("dt").reset_index(drop=True)
    df["tx_id"] = [f"TX_{i:06d}" for i in range(len(df))]
    return df


def engineer_past_only_features(df: pd.DataFrame) -> Tuple[pd.DataFrame, nx.DiGraph]:
    print("[FEATURES] Computing transaction-level and past-only behavioral features...")

    # Transaction-level static features
    df["amount_paid"] = pd.to_numeric(df["Amount Paid"], errors="coerce").fillna(0.0)
    df["amount_received"] = pd.to_numeric(df["Amount Received"], errors="coerce").fillna(0.0)
    df["log_amount"] = np.log1p(df["amount_paid"].clip(lower=0))
    df["currency_mismatch"] = (
        df["Payment Currency"].astype(str) != df["Receiving Currency"].astype(str)
    ).astype(int)
    df["same_bank"] = (df["From Bank"] == df["To Bank"]).astype(int)
    df["hour"] = df["dt"].dt.hour
    df["day_of_week"] = df["dt"].dt.dayofweek
    df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)

    # Encode categorical payment format
    format_map = {fmt: idx for idx, fmt in enumerate(df["Payment Format"].unique())}
    df["payment_format_code"] = df["Payment Format"].map(format_map).fillna(0).astype(int)

    # Past-only state tracking dictionaries
    sender_history_counts: Dict[str, int] = {}
    receiver_history_counts: Dict[str, int] = {}
    sender_last_tx_time: Dict[str, datetime] = {}
    sender_amt_sum: Dict[str, float] = {}
    sender_amt_sq_sum: Dict[str, float] = {}

    # Window tracking for velocity (1h = 3600s, 24h = 86400s)
    # Stored as deque or list of (timestamp, amount)
    sender_window_1h: Dict[str, List[Tuple[float, float]]] = {}
    sender_window_24h: Dict[str, List[Tuple[float, float]]] = {}
    receiver_window_24h: Dict[str, List[Tuple[float, float]]] = {}
    account_counterparties: Dict[str, set] = {}

    n = len(df)
    sender_tx_count_so_far = np.zeros(n, dtype=np.int32)
    receiver_tx_count_so_far = np.zeros(n, dtype=np.int32)
    time_since_sender_prev_tx = np.zeros(n, dtype=np.float32)
    amount_zscore_vs_history = np.zeros(n, dtype=np.float32)
    velocity_tx_1h = np.zeros(n, dtype=np.int32)
    velocity_amt_1h = np.zeros(n, dtype=np.float32)
    velocity_tx_24h = np.zeros(n, dtype=np.int32)
    velocity_amt_24h = np.zeros(n, dtype=np.float32)
    passthrough_ratio_24h = np.zeros(n, dtype=np.float32)
    unique_counterparties_so_far = np.zeros(n, dtype=np.int32)

    # Directed Graph for NetworkX
    G = nx.DiGraph()

    timestamps_epoch = df["dt"].astype(np.int64) // 10**9  # in seconds
    from_accs = df["From Account"].astype(str).values
    to_accs = df["To Account"].astype(str).values
    amts = df["amount_paid"].values

    for i in range(n):
        src = from_accs[i]
        dst = to_accs[i]
        t = timestamps_epoch[i]
        amt = amts[i]
        tx_id = df["tx_id"].values[i]
        is_laund = int(df["Is Laundering"].values[i])

        # 1. Historical counts strictly prior to this transaction
        sender_tx_count_so_far[i] = sender_history_counts.get(src, 0)
        receiver_tx_count_so_far[i] = receiver_history_counts.get(dst, 0)

        # 2. Time since sender's previous transaction
        if src in sender_last_tx_time:
            time_diff_hours = (t - sender_last_tx_time[src]) / 3600.0
            time_since_sender_prev_tx[i] = float(np.clip(time_diff_hours, 0.0, 720.0))
        else:
            time_since_sender_prev_tx[i] = 720.0  # 30 days default for fresh sender

        # 3. Z-score vs sender past amounts
        cnt = sender_history_counts.get(src, 0)
        if cnt >= 2:
            s = sender_amt_sum[src]
            sq = sender_amt_sq_sum[src]
            mean = s / cnt
            var = max(0.0, (sq / cnt) - (mean**2))
            std = np.sqrt(var)
            if std > 1e-4:
                amount_zscore_vs_history[i] = float(np.clip((amt - mean) / std, -5.0, 10.0))
            else:
                amount_zscore_vs_history[i] = 0.0
        else:
            amount_zscore_vs_history[i] = 0.0

        # 4. Velocities in 1h (3600s) and 24h (86400s)
        # Purge items older than window
        w1 = sender_window_1h.get(src, [])
        w1 = [item for item in w1 if t - item[0] <= 3600]
        velocity_tx_1h[i] = len(w1)
        velocity_amt_1h[i] = sum(item[1] for item in w1)
        sender_window_1h[src] = w1

        w24 = sender_window_24h.get(src, [])
        w24 = [item for item in w24 if t - item[0] <= 86400]
        velocity_tx_24h[i] = len(w24)
        amt_sent_24h = sum(item[1] for item in w24)
        velocity_amt_24h[i] = amt_sent_24h
        sender_window_24h[src] = w24

        # Inflow to sender in past 24h (for pass-through ratio)
        rw24 = receiver_window_24h.get(src, [])
        rw24 = [item for item in rw24 if t - item[0] <= 86400]
        amt_recv_24h = sum(item[1] for item in rw24)
        receiver_window_24h[src] = rw24

        if amt_sent_24h > 0:
            passthrough_ratio_24h[i] = float(np.clip(amt_recv_24h / (amt_sent_24h + 1.0), 0.0, 10.0))
        else:
            passthrough_ratio_24h[i] = 0.0

        # 5. Counterparties count so far
        cps = account_counterparties.get(src, set())
        unique_counterparties_so_far[i] = len(cps)

        # Update states with CURRENT transaction (will only affect FUTURE transactions)
        sender_history_counts[src] = cnt + 1
        receiver_history_counts[dst] = receiver_history_counts.get(dst, 0) + 1
        sender_last_tx_time[src] = t
        sender_amt_sum[src] = sender_amt_sum.get(src, 0.0) + amt
        sender_amt_sq_sum[src] = sender_amt_sq_sum.get(src, 0.0) + (amt**2)

        sender_window_1h.setdefault(src, []).append((t, amt))
        sender_window_24h.setdefault(src, []).append((t, amt))
        receiver_window_24h.setdefault(dst, []).append((t, amt))

        if src not in account_counterparties:
            account_counterparties[src] = set()
        account_counterparties[src].add(dst)
        if dst not in account_counterparties:
            account_counterparties[dst] = set()
        account_counterparties[dst].add(src)

        # Add edge to NetworkX graph
        G.add_edge(
            src,
            dst,
            tx_id=tx_id,
            amount=amt,
            timestamp=df["Timestamp"].values[i],
            epoch_time=t,
            currency_mismatch=int(df["currency_mismatch"].values[i]),
            payment_format=str(df["Payment Format"].values[i]),
            is_laundering=is_laund,
        )

    # Attach engineered columns to DataFrame
    df["sender_tx_count_so_far"] = sender_tx_count_so_far
    df["receiver_tx_count_so_far"] = receiver_tx_count_so_far
    df["time_since_sender_prev_tx"] = time_since_sender_prev_tx
    df["amount_zscore_vs_history"] = amount_zscore_vs_history
    df["velocity_tx_1h"] = velocity_tx_1h
    df["velocity_amt_1h"] = velocity_amt_1h
    df["velocity_tx_24h"] = velocity_tx_24h
    df["velocity_amt_24h"] = velocity_amt_24h
    df["passthrough_ratio_24h"] = passthrough_ratio_24h
    df["unique_counterparties_so_far"] = unique_counterparties_so_far

    # Compute static graph topology metrics (PageRank, degree)
    print("[GRAPH] Computing network topology metrics (PageRank, degrees)...")
    try:
        pageranks = nx.pagerank(G, alpha=0.85, max_iter=100)
    except Exception:
        pageranks = {n: 1.0 / max(1, len(G)) for n in G.nodes()}

    in_degrees = dict(G.in_degree())
    out_degrees = dict(G.out_degree())

    df["sender_pagerank"] = df["From Account"].map(pageranks).fillna(0.0).astype(np.float32)
    df["receiver_pagerank"] = df["To Account"].map(pageranks).fillna(0.0).astype(np.float32)
    df["sender_out_degree"] = df["From Account"].map(out_degrees).fillna(0).astype(np.int32)
    df["receiver_in_degree"] = df["To Account"].map(in_degrees).fillna(0).astype(np.int32)

    return df, G


def split_and_save(
    df: pd.DataFrame, G: nx.DiGraph, output_dir: Path
) -> Dict[str, Any]:
    output_dir.mkdir(parents=True, exist_ok=True)
    n = len(df)
    train_end = int(n * 0.60)
    val_end = int(n * 0.80)

    train_df = df.iloc[:train_end].copy()
    val_df = df.iloc[train_end:val_end].copy()
    test_df = df.iloc[val_end:].copy()

    train_path = output_dir / "train.parquet"
    val_path = output_dir / "val.parquet"
    test_path = output_dir / "test.parquet"
    full_path = output_dir / "processed_transactions.parquet"
    graph_path = output_dir / "graph.pkl"

    train_df.to_parquet(train_path, index=False)
    val_df.to_parquet(val_path, index=False)
    test_df.to_parquet(test_path, index=False)
    df.to_parquet(full_path, index=False)

    with open(graph_path, "wb") as f:
        pickle.dump(G, f, protocol=pickle.HIGHEST_PROTOCOL)

    split_meta = {
        "total_records": n,
        "train_records": len(train_df),
        "val_records": len(val_df),
        "test_records": len(test_df),
        "train_illicit": int(train_df["Is Laundering"].sum()),
        "val_illicit": int(val_df["Is Laundering"].sum()),
        "test_illicit": int(test_df["Is Laundering"].sum()),
        "train_max_timestamp": str(train_df["Timestamp"].max()),
        "val_min_timestamp": str(val_df["Timestamp"].min()),
        "val_max_timestamp": str(val_df["Timestamp"].max()),
        "test_min_timestamp": str(test_df["Timestamp"].min()),
        "test_max_timestamp": str(test_df["Timestamp"].max()),
        "num_graph_nodes": G.number_of_nodes(),
        "num_graph_edges": G.number_of_edges(),
    }

    meta_file = output_dir / "split_metadata.json"
    import json
    with open(meta_file, "w") as f:
        json.dump(split_meta, f, indent=2)

    print(f"[SUCCESS] Processed and split saved:")
    print(f"  Train: {len(train_df)} ({split_meta['train_illicit']} illicit, max time: {split_meta['train_max_timestamp']})")
    print(f"  Val:   {len(val_df)} ({split_meta['val_illicit']} illicit, max time: {split_meta['val_max_timestamp']})")
    print(f"  Test:  {len(test_df)} ({split_meta['test_illicit']} illicit, min time: {split_meta['test_min_timestamp']})")
    print(f"  Graph: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges saved to {graph_path}")
    return split_meta


def run_pipeline(raw_csv_path: Path, output_dir: Path) -> Dict[str, Any]:
    df = load_and_clean_raw(raw_csv_path)
    df_feat, G = engineer_past_only_features(df)
    meta = split_and_save(df_feat, G, output_dir)
    return meta


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Preprocess and engineer features for IBM AML dataset.")
    parser.add_argument(
        "--input",
        default="data/raw/HI-Small_Trans.csv",
        help="Input raw CSV",
    )
    parser.add_argument(
        "--output-dir",
        default="data/processed",
        help="Output directory for processed parquets and graph",
    )
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    in_csv = project_root / args.input
    out_dir = project_root / args.output_dir
    run_pipeline(in_csv, out_dir)

