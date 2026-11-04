"""
Unit tests for model artifacts and metrics integrity.
"""

import json
from pathlib import Path
import pytest
import pandas as pd


def test_metrics_artifacts_exist_and_bounded():
    project_root = Path(__file__).resolve().parent.parent
    metrics_path = project_root / "models" / "outputs" / "metrics.json"
    assert metrics_path.exists(), "metrics.json does not exist"

    with open(metrics_path, "r") as f:
        data = json.load(f)

    assert "xgboost" in data
    assert "gnn" in data
    assert "ensemble" in data

    ens_metrics = data["ensemble"]
    assert 0.0 <= ens_metrics["f1"] <= 1.0
    assert 0.0 <= ens_metrics["roc_auc"] <= 1.0
    assert 0.0 <= ens_metrics["pr_auc"] <= 1.0


def test_alerts_dataset_contains_diverse_typologies():
    project_root = Path(__file__).resolve().parent.parent
    alerts_path = project_root / "models" / "outputs" / "alerts.parquet"
    assert alerts_path.exists(), "alerts.parquet not found"

    df = pd.read_parquet(alerts_path)
    assert len(df) >= 15, f"Expected at least 15 alert cases, found {len(df)}"

    typologies = set(df["typology_hint"])
    assert len(typologies) >= 4, f"Expected at least 4 typologies, found {len(typologies)}"

