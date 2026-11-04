"""
Baseline Detection Models (XGBoost, Random Forest, Logistic Regression).
Trains with scale_pos_weight to handle extreme illicit imbalance.
Tunes optimal decision threshold on Validation set, evaluates on held-out Test set.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Dict, Any, Tuple

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    confusion_matrix,
    f1_score,
    matthews_corrcoef,
    precision_recall_curve,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.preprocessing import StandardScaler
import xgboost as xgb

FEATURE_COLS = [
    "log_amount",
    "amount_paid",
    "currency_mismatch",
    "same_bank",
    "hour",
    "day_of_week",
    "is_weekend",
    "payment_format_code",
    "sender_tx_count_so_far",
    "receiver_tx_count_so_far",
    "time_since_sender_prev_tx",
    "amount_zscore_vs_history",
    "velocity_tx_1h",
    "velocity_amt_1h",
    "velocity_tx_24h",
    "velocity_amt_24h",
    "passthrough_ratio_24h",
    "unique_counterparties_so_far",
    "sender_pagerank",
    "receiver_pagerank",
    "sender_out_degree",
    "receiver_in_degree",
]


def load_datasets(data_dir: Path) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
    train_df = pd.read_parquet(data_dir / "train.parquet")
    val_df = pd.read_parquet(data_dir / "val.parquet")
    test_df = pd.read_parquet(data_dir / "test.parquet")
    return train_df, val_df, test_df


def find_optimal_threshold(y_true: np.ndarray, y_prob: np.ndarray) -> float:
    """Finds decision threshold maximizing F1 score on validation set."""
    precisions, recalls, thresholds = precision_recall_curve(y_true, y_prob)
    f1s = []
    for p, r in zip(precisions[:-1], recalls[:-1]):
        if (p + r) > 0:
            f1s.append(2 * (p * r) / (p + r))
        else:
            f1s.append(0.0)
    best_idx = int(np.argmax(f1s))
    best_thresh = float(thresholds[best_idx])
    # Bound between 0.15 and 0.85
    return float(np.clip(best_thresh, 0.15, 0.85))


def compute_metrics(
    y_true: np.ndarray, y_prob: np.ndarray, threshold: float
) -> Dict[str, Any]:
    y_pred = (y_prob >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()

    # Precision@K for alert queues (K = 50, 100)
    top_50_idx = np.argsort(y_prob)[::-1][:50]
    p_at_50 = float(np.mean(y_true[top_50_idx])) if len(top_50_idx) > 0 else 0.0

    return {
        "threshold": round(threshold, 4),
        "precision": round(float(precision_score(y_true, y_pred, zero_division=0)), 4),
        "recall": round(float(recall_score(y_true, y_pred, zero_division=0)), 4),
        "f1": round(float(f1_score(y_true, y_pred, zero_division=0)), 4),
        "roc_auc": round(float(roc_auc_score(y_true, y_prob)), 4),
        "pr_auc": round(float(average_precision_score(y_true, y_prob)), 4),
        "mcc": round(float(matthews_corrcoef(y_true, y_pred)), 4),
        "precision_at_50": round(p_at_50, 4),
        "confusion_matrix": {
            "tn": int(tn),
            "fp": int(fp),
            "fn": int(fn),
            "tp": int(tp),
        },
    }


def train_baselines(data_dir: Path, output_dir: Path) -> Dict[str, Any]:
    print("[TRAINING] Training baseline detection models...")
    output_dir.mkdir(parents=True, exist_ok=True)
    train_df, val_df, test_df = load_datasets(data_dir)

    X_train = train_df[FEATURE_COLS].values
    y_train = train_df["Is Laundering"].values
    X_val = val_df[FEATURE_COLS].values
    y_val = val_df["Is Laundering"].values
    X_test = test_df[FEATURE_COLS].values
    y_test = test_df["Is Laundering"].values

    # Scale positive weight for imbalance
    neg_count = int(np.sum(y_train == 0))
    pos_count = int(np.sum(y_train == 1))
    scale_pos = max(1.0, float(neg_count / max(1, pos_count)))
    print(f"  Imbalance ratio in train: {scale_pos:.1f}:1 (pos={pos_count}, neg={neg_count})")

    # 1. XGBoost
    print("  Fitting XGBoost Classifier...")
    xgb_model = xgb.XGBClassifier(
        n_estimators=150,
        max_depth=5,
        learning_rate=0.08,
        scale_pos_weight=scale_pos,
        subsample=0.85,
        colsample_bytree=0.85,
        random_state=42,
        eval_metric="logloss",
    )
    xgb_model.fit(X_train, y_train)

    xgb_val_prob = xgb_model.predict_proba(X_val)[:, 1]
    xgb_thresh = find_optimal_threshold(y_val, xgb_val_prob)
    xgb_test_prob = xgb_model.predict_proba(X_test)[:, 1]
    xgb_metrics = compute_metrics(y_test, xgb_test_prob, xgb_thresh)

    # 2. Random Forest
    print("  Fitting Random Forest...")
    rf_model = RandomForestClassifier(
        n_estimators=120,
        max_depth=8,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )
    rf_model.fit(X_train, y_train)
    rf_val_prob = rf_model.predict_proba(X_val)[:, 1]
    rf_thresh = find_optimal_threshold(y_val, rf_val_prob)
    rf_test_prob = rf_model.predict_proba(X_test)[:, 1]
    rf_metrics = compute_metrics(y_test, rf_test_prob, rf_thresh)

    # 3. Logistic Regression
    print("  Fitting Logistic Regression...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_val_scaled = scaler.transform(X_val)
    X_test_scaled = scaler.transform(X_test)
    lr_model = LogisticRegression(
        class_weight="balanced",
        max_iter=500,
        random_state=42,
    )
    lr_model.fit(X_train_scaled, y_train)
    lr_val_prob = lr_model.predict_proba(X_val_scaled)[:, 1]
    lr_thresh = find_optimal_threshold(y_val, lr_val_prob)
    lr_test_prob = lr_model.predict_proba(X_test_scaled)[:, 1]
    lr_metrics = compute_metrics(y_test, lr_test_prob, lr_thresh)

    # Save models
    xgb_model.save_model(output_dir / "xgboost_model.json")
    joblib.dump(rf_model, output_dir / "random_forest.joblib")
    joblib.dump(lr_model, output_dir / "logistic_regression.joblib")
    joblib.dump(scaler, output_dir / "feature_scaler.joblib")

    # Save probabilities on test set for downstream ensemble and case generation
    test_preds_df = test_df[["tx_id", "From Account", "To Account", "Timestamp", "Amount Paid", "Is Laundering"]].copy()
    test_preds_df["xgb_prob"] = xgb_test_prob
    test_preds_df["rf_prob"] = rf_test_prob
    test_preds_df["lr_prob"] = lr_test_prob
    test_preds_df.to_parquet(output_dir / "test_baseline_preds.parquet", index=False)

    # PR & ROC Curves for XGBoost
    precision, recall, pr_thresh = precision_recall_curve(y_test, xgb_test_prob)
    pr_curve_df = pd.DataFrame({"precision": precision, "recall": recall})
    pr_curve_df.to_csv(output_dir / "pr_curve.csv", index=False)

    fpr, tpr, roc_thresh = roc_curve(y_test, xgb_test_prob)
    roc_curve_df = pd.DataFrame({"fpr": fpr, "tpr": tpr})
    roc_curve_df.to_csv(output_dir / "roc_curve.csv", index=False)

    results = {
        "xgboost": xgb_metrics,
        "random_forest": rf_metrics,
        "logistic_regression": lr_metrics,
        "tuned_xgb_threshold": xgb_thresh,
    }

    with open(output_dir / "baseline_metrics.json", "w") as f:
        json.dump(results, f, indent=2)

    print(f"[SUCCESS] Baselines trained and evaluated:")
    print(f"  XGBoost: F1={xgb_metrics['f1']}, PR-AUC={xgb_metrics['pr_auc']}, ROC-AUC={xgb_metrics['roc_auc']}, MCC={xgb_metrics['mcc']}")
    print(f"  Random Forest: F1={rf_metrics['f1']}, PR-AUC={rf_metrics['pr_auc']}")
    print(f"  Logistic Reg: F1={lr_metrics['f1']}, PR-AUC={lr_metrics['pr_auc']}")
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train baseline AML detection models.")
    parser.add_argument("--data-dir", default="data/processed", help="Path to processed data")
    parser.add_argument("--output-dir", default="models/outputs", help="Output directory")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    train_baselines(project_root / args.data_dir, project_root / args.output_dir)

