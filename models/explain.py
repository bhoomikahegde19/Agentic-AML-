"""
Explainability Module for Detection Models (L3).
Computes SHAP feature importance for XGBoost (global and per-case reasons)
and edge attribution masks for the Graph Neural Network.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

# Add project root to sys.path
PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from typing import Dict, List, Any

import numpy as np
import pandas as pd
import shap
import xgboost as xgb

from models.train_baseline import FEATURE_COLS


def compute_shap_explanations(
    model_path: Path, test_parquet_path: Path, output_dir: Path
) -> Dict[str, Any]:
    print("[EXPLAIN] Computing SHAP attributions for XGBoost...")
    output_dir.mkdir(parents=True, exist_ok=True)

    xgb_model = xgb.XGBClassifier()
    xgb_model.load_model(model_path)

    test_df = pd.read_parquet(test_parquet_path)
    X_test = test_df[FEATURE_COLS].values

    # Compute SHAP on a representative subset of test data (e.g. 500 samples)
    sample_indices = np.random.choice(len(X_test), min(500, len(X_test)), replace=False)
    X_sample = X_test[sample_indices]

    explainer = shap.TreeExplainer(xgb_model)
    shap_values = explainer.shap_values(X_sample)

    # Global importance (mean absolute SHAP)
    mean_abs_shap = np.mean(np.abs(shap_values), axis=0)
    importance_df = pd.DataFrame({
        "feature": FEATURE_COLS,
        "importance": mean_abs_shap,
    }).sort_values("importance", ascending=False).reset_index(drop=True)

    importance_df.to_csv(output_dir / "shap_importance.csv", index=False)

    global_summary = [
        {"feature": row["feature"], "importance": round(float(row["importance"]), 4)}
        for _, row in importance_df.iterrows()
    ]

    with open(output_dir / "shap_global.json", "w") as f:
        json.dump(global_summary, f, indent=2)

    print(f"[SUCCESS] SHAP global feature importances saved to {output_dir / 'shap_global.json'}")
    print("  Top 5 features:")
    for item in global_summary[:5]:
        print(f"    - {item['feature']}: {item['importance']:.4f}")

    return {"global_shap": global_summary}


def explain_single_transaction(
    model_path: Path, feature_vector: np.ndarray
) -> List[Dict[str, Any]]:
    """Generates the top local feature drivers for a single suspicious transaction."""
    xgb_model = xgb.XGBClassifier()
    xgb_model.load_model(model_path)
    explainer = shap.TreeExplainer(xgb_model)

    if feature_vector.ndim == 1:
        feature_vector = feature_vector.reshape(1, -1)

    shap_vals = explainer.shap_values(feature_vector)[0]
    indices = np.argsort(shap_vals)[::-1]  # Highest positive push towards illicit

    reasons = []
    for idx in indices[:5]:
        reasons.append({
            "feature": FEATURE_COLS[idx],
            "shap_value": round(float(shap_vals[idx]), 4),
            "feature_value": round(float(feature_vector[0][idx]), 4),
        })
    return reasons


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Compute SHAP explanations.")
    parser.add_argument("--model-path", default="models/outputs/xgboost_model.json")
    parser.add_argument("--test-path", default="data/processed/test.parquet")
    parser.add_argument("--output-dir", default="models/outputs")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    compute_shap_explanations(
        project_root / args.model_path,
        project_root / args.test_path,
        project_root / args.output_dir,
    )
