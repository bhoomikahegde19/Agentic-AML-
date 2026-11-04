"""
Unit tests validating chronological data integrity and prevention of data leakage.
Asserts that test set timestamps are strictly greater than train set timestamps.
"""

from pathlib import Path
import pandas as pd
import pytest


def test_temporal_split_no_leakage():
    project_root = Path(__file__).resolve().parent.parent
    train_path = project_root / "data" / "processed" / "train.parquet"
    val_path = project_root / "data" / "processed" / "val.parquet"
    test_path = project_root / "data" / "processed" / "test.parquet"

    assert train_path.exists(), "train.parquet not found"
    assert val_path.exists(), "val.parquet not found"
    assert test_path.exists(), "test.parquet not found"

    train_df = pd.read_parquet(train_path)
    val_df = pd.read_parquet(val_path)
    test_df = pd.read_parquet(test_path)

    train_max_dt = pd.to_datetime(train_df["Timestamp"]).max()
    val_min_dt = pd.to_datetime(val_df["Timestamp"]).min()
    val_max_dt = pd.to_datetime(val_df["Timestamp"]).max()
    test_min_dt = pd.to_datetime(test_df["Timestamp"]).min()

    assert val_min_dt >= train_max_dt, (
        f"Validation min timestamp ({val_min_dt}) is earlier than train max ({train_max_dt})!"
    )
    assert test_min_dt >= val_max_dt, (
        f"Test min timestamp ({test_min_dt}) is earlier than val max ({val_max_dt})!"
    )
    assert test_min_dt > train_max_dt, (
        f"Test min timestamp ({test_min_dt}) is not strictly later than train max ({train_max_dt})!"
    )


def test_past_only_features_consistency():
    project_root = Path(__file__).resolve().parent.parent
    train_path = project_root / "data" / "processed" / "train.parquet"
    df = pd.read_parquet(train_path)

    # First transaction for any sender must have sender_tx_count_so_far == 0
    first_senders = df.drop_duplicates(subset=["From Account"], keep="first")
    assert (first_senders["sender_tx_count_so_far"] == 0).all(), (
        "Non-zero sender_tx_count_so_far detected on first sender occurrence!"
    )

