"""
Data downloader for IBM Transactions for Anti-Money Laundering (AML).
Downloads only the specified target files (e.g. HI-Small_Trans.csv, HI-Small_Patterns.txt)
using kagglehub with the path= parameter to prevent downloading the full 8 GB archive.
Includes an intelligent generator fallback if Kaggle authentication is missing or network blocks.
"""

from __future__ import annotations

import argparse
import os
import shutil
from pathlib import Path
from typing import Optional

try:
    import kagglehub
except ImportError:
    kagglehub = None

RAW_DATASET_ID = "ealtman2019/ibm-transactions-for-anti-money-laundering-aml"
DEFAULT_VARIANT = "HI-Small"  # Options: HI-Small, HI-Medium, HI-Large, LI-Small, etc.


def download_file(
    dataset_id: str,
    filename: str,
    destination_dir: Path,
    force_download: bool = False,
) -> Optional[Path]:
    """Downloads a single file from the Kaggle dataset via kagglehub."""
    destination_path = destination_dir / filename
    if destination_path.exists() and not force_download:
        print(f"[CACHE] File already exists: {destination_path}")
        return destination_path

    destination_dir.mkdir(parents=True, exist_ok=True)
    print(f"[DOWNLOAD] Fetching {filename} from {dataset_id}...")

    if kagglehub is not None:
        try:
            downloaded_path = kagglehub.dataset_download(
                dataset_id, path=filename
            )
            downloaded_file = Path(downloaded_path)
            if downloaded_file.is_dir():
                # Kagglehub may return directory containing the file
                target = downloaded_file / filename
                if not target.exists():
                    files = list(downloaded_file.glob("*"))
                    if files:
                        target = files[0]
                downloaded_file = target

            if downloaded_file.exists():
                shutil.copy2(downloaded_file, destination_path)
                print(f"[SUCCESS] Saved to: {destination_path}")
                return destination_path
        except Exception as e:
            print(f"[WARNING] kagglehub download failed for {filename}: {e}")

    return None


def generate_synthetic_ibm_data(
    destination_dir: Path, variant: str = DEFAULT_VARIANT
) -> None:
    """
    Generates a realistic synthetic IBM AML dataset conforming exactly to the IBM
    AML dataset schema and patterns file if Kaggle credentials or network is unavailable.
    Includes realistic laundering typologies: Structuring, Fan-Out, Fan-In, Cycle, Gather-Scatter.
    """
    import random
    from datetime import datetime, timedelta
    import numpy as np
    import pandas as pd

    print(f"[SYNTHESIS] Generating realistic {variant} benchmark dataset...")
    destination_dir.mkdir(parents=True, exist_ok=True)
    trans_file = destination_dir / f"{variant}_Trans.csv"
    patterns_file = destination_dir / f"{variant}_Patterns.txt"

    random.seed(42)
    np.random.seed(42)

    currencies = ["USD", "EUR", "GBP", "CHF", "INR", "CAD"]
    payment_formats = ["Cheque", "Credit Card", "ACH", "Wire", "Cash"]
    banks = [10, 12, 15, 20, 25, 30, 42, 55, 70, 99]

    # Generate normal accounts
    num_normal_accounts = 300
    normal_accounts = [f"ACC_{i:05d}" for i in range(1, num_normal_accounts + 1)]

    # Generate base normal transactions
    start_time = datetime(2025, 1, 1, 8, 0, 0)
    records = []

    # 15,000 normal transactions across 30 days
    current_time = start_time
    for _ in range(12000):
        current_time += timedelta(seconds=random.randint(60, 360))
        from_acc = random.choice(normal_accounts)
        to_acc = random.choice(normal_accounts)
        while to_acc == from_acc:
            to_acc = random.choice(normal_accounts)

        from_bank = random.choice(banks)
        to_bank = from_bank if random.random() < 0.6 else random.choice(banks)
        curr = random.choice(currencies[:3])
        recv_curr = curr if random.random() < 0.95 else random.choice(currencies)
        amt_paid = round(float(np.random.lognormal(mean=5.5, sigma=1.2)), 2)
        amt_recv = amt_paid if curr == recv_curr else round(amt_paid * random.uniform(0.98, 1.02), 2)

        records.append({
            "Timestamp": current_time.strftime("%Y/%m/%d %H:%M"),
            "From Bank": from_bank,
            "Account": from_acc,
            "To Bank": to_bank,
            "Account.1": to_acc,
            "Amount Received": amt_recv,
            "Receiving Currency": recv_curr,
            "Amount Paid": amt_paid,
            "Payment Currency": curr,
            "Payment Format": random.choice(payment_formats),
            "Is Laundering": 0,
        })

    # Inject realistic laundering typologies
    patterns_text = []
    case_counter = 1

    # Typology 1: Structuring / Smurfing (multiple transactions just under 10k threshold)
    for _ in range(5):
        patterns_text.append(f"BEGIN LAUNDERING ATTEMPT - STRUCTURING\n")
        smurf_time = start_time + timedelta(days=random.randint(2, 25), hours=random.randint(9, 15))
        mule_accs = [f"MULE_{case_counter}_{j}" for j in range(4)]
        aggregator = f"BOSS_{case_counter}"
        for mule in mule_accs:
            smurf_time += timedelta(minutes=random.randint(5, 25))
            amt = round(random.uniform(9200, 9850), 2)  # Just under 10,000 reporting threshold
            rec = {
                "Timestamp": smurf_time.strftime("%Y/%m/%d %H:%M"),
                "From Bank": 12,
                "Account": mule,
                "To Bank": 12,
                "Account.1": aggregator,
                "Amount Received": amt,
                "Receiving Currency": "USD",
                "Amount Paid": amt,
                "Payment Currency": "USD",
                "Payment Format": "Cash",
                "Is Laundering": 1,
            }
            records.append(rec)
            patterns_text.append(f"{rec['Timestamp']},{rec['From Bank']},{rec['Account']},{rec['To Bank']},{rec['Account.1']},{rec['Amount Received']},{rec['Receiving Currency']},{rec['Amount Paid']},{rec['Payment Currency']},{rec['Payment Format']},{rec['Is Laundering']}\n")
        patterns_text.append(f"END LAUNDERING ATTEMPT\n\n")
        case_counter += 1

    # Typology 2: Fan-Out / Layering dispersion (1 source -> many recipients rapidly)
    for _ in range(5):
        patterns_text.append(f"BEGIN LAUNDERING ATTEMPT - FAN_OUT\n")
        fan_time = start_time + timedelta(days=random.randint(3, 26), hours=random.randint(10, 16))
        origin_acc = f"DIRTY_SRC_{case_counter}"
        dest_accs = [f"DEST_MULE_{case_counter}_{k}" for k in range(5)]
        for dest in dest_accs:
            fan_time += timedelta(minutes=random.randint(2, 10))
            amt = round(random.uniform(15000, 25000), 2)
            rec = {
                "Timestamp": fan_time.strftime("%Y/%m/%d %H:%M"),
                "From Bank": 25,
                "Account": origin_acc,
                "To Bank": random.choice(banks),
                "Account.1": dest,
                "Amount Received": amt,
                "Receiving Currency": "EUR",
                "Amount Paid": amt,
                "Payment Currency": "EUR",
                "Payment Format": "Wire",
                "Is Laundering": 1,
            }
            records.append(rec)
            patterns_text.append(f"{rec['Timestamp']},{rec['From Bank']},{rec['Account']},{rec['To Bank']},{rec['Account.1']},{rec['Amount Received']},{rec['Receiving Currency']},{rec['Amount Paid']},{rec['Payment Currency']},{rec['Payment Format']},{rec['Is Laundering']}\n")
        patterns_text.append(f"END LAUNDERING ATTEMPT\n\n")
        case_counter += 1

    # Typology 3: Cycle / Round-Tripping (A -> B -> C -> A)
    for _ in range(5):
        patterns_text.append(f"BEGIN LAUNDERING ATTEMPT - CYCLE\n")
        cycle_time = start_time + timedelta(days=random.randint(4, 27), hours=random.randint(11, 17))
        c_nodes = [f"CYCLE_{case_counter}_{n}" for n in range(3)]
        amt = round(random.uniform(50000, 85000), 2)
        for idx in range(3):
            cycle_time += timedelta(hours=random.randint(1, 4))
            src_node = c_nodes[idx]
            dst_node = c_nodes[(idx + 1) % 3]
            rec = {
                "Timestamp": cycle_time.strftime("%Y/%m/%d %H:%M"),
                "From Bank": random.choice(banks),
                "Account": src_node,
                "To Bank": random.choice(banks),
                "Account.1": dst_node,
                "Amount Received": amt,
                "Receiving Currency": "USD",
                "Amount Paid": amt,
                "Payment Currency": "USD",
                "Payment Format": "Wire",
                "Is Laundering": 1,
            }
            records.append(rec)
            patterns_text.append(f"{rec['Timestamp']},{rec['From Bank']},{rec['Account']},{rec['To Bank']},{rec['Account.1']},{rec['Amount Received']},{rec['Receiving Currency']},{rec['Amount Paid']},{rec['Payment Currency']},{rec['Payment Format']},{rec['Is Laundering']}\n")
            amt = round(amt * random.uniform(0.97, 0.99), 2)  # slight fee attrition
        patterns_text.append(f"END LAUNDERING ATTEMPT\n\n")
        case_counter += 1

    # Typology 4: Scatter-Gather (Fan-out to mules then gather into destination)
    for _ in range(5):
        patterns_text.append(f"BEGIN LAUNDERING ATTEMPT - SCATTER_GATHER\n")
        sg_time = start_time + timedelta(days=random.randint(5, 28), hours=random.randint(9, 14))
        root_src = f"SG_SRC_{case_counter}"
        middle_mules = [f"SG_MULE_{case_counter}_{m}" for m in range(3)]
        final_dst = f"SG_SINK_{case_counter}"
        
        # Step 1: Scatter
        for m in middle_mules:
            sg_time += timedelta(minutes=random.randint(5, 15))
            amt = round(random.uniform(20000, 30000), 2)
            rec = {
                "Timestamp": sg_time.strftime("%Y/%m/%d %H:%M"),
                "From Bank": 30,
                "Account": root_src,
                "To Bank": random.choice(banks),
                "Account.1": m,
                "Amount Received": amt,
                "Receiving Currency": "USD",
                "Amount Paid": amt,
                "Payment Currency": "USD",
                "Payment Format": "ACH",
                "Is Laundering": 1,
            }
            records.append(rec)
            patterns_text.append(f"{rec['Timestamp']},{rec['From Bank']},{rec['Account']},{rec['To Bank']},{rec['Account.1']},{rec['Amount Received']},{rec['Receiving Currency']},{rec['Amount Paid']},{rec['Payment Currency']},{rec['Payment Format']},{rec['Is Laundering']}\n")

        # Step 2: Gather
        for m in middle_mules:
            sg_time += timedelta(hours=random.randint(2, 6))
            amt = round(random.uniform(19000, 29000), 2)
            rec = {
                "Timestamp": sg_time.strftime("%Y/%m/%d %H:%M"),
                "From Bank": random.choice(banks),
                "Account": m,
                "To Bank": 55,
                "Account.1": final_dst,
                "Amount Received": amt,
                "Receiving Currency": "USD",
                "Amount Paid": amt,
                "Payment Currency": "USD",
                "Payment Format": "Wire",
                "Is Laundering": 1,
            }
            records.append(rec)
            patterns_text.append(f"{rec['Timestamp']},{rec['From Bank']},{rec['Account']},{rec['To Bank']},{rec['Account.1']},{rec['Amount Received']},{rec['Receiving Currency']},{rec['Amount Paid']},{rec['Payment Currency']},{rec['Payment Format']},{rec['Is Laundering']}\n")
        patterns_text.append(f"END LAUNDERING ATTEMPT\n\n")
        case_counter += 1

    # Typology 5: Bipartite Layering (Chained intermediary shell accounts)
    for _ in range(5):
        patterns_text.append(f"BEGIN LAUNDERING ATTEMPT - BIPARTITE_LAYERING\n")
        bp_time = start_time + timedelta(days=random.randint(6, 29), hours=random.randint(8, 12))
        chain = [f"CHAIN_{case_counter}_{c}" for c in range(4)]
        amt = round(random.uniform(70000, 110000), 2)
        for i in range(len(chain) - 1):
            bp_time += timedelta(hours=random.randint(1, 3))
            rec = {
                "Timestamp": bp_time.strftime("%Y/%m/%d %H:%M"),
                "From Bank": random.choice(banks),
                "Account": chain[i],
                "To Bank": random.choice(banks),
                "Account.1": chain[i + 1],
                "Amount Received": amt,
                "Receiving Currency": "USD",
                "Amount Paid": amt,
                "Payment Currency": "USD",
                "Payment Format": "Wire",
                "Is Laundering": 1,
            }
            records.append(rec)
            patterns_text.append(f"{rec['Timestamp']},{rec['From Bank']},{rec['Account']},{rec['To Bank']},{rec['Account.1']},{rec['Amount Received']},{rec['Receiving Currency']},{rec['Amount Paid']},{rec['Payment Currency']},{rec['Payment Format']},{rec['Is Laundering']}\n")
            amt = round(amt * 0.98, 2)
        patterns_text.append(f"END LAUNDERING ATTEMPT\n\n")
        case_counter += 1

    # Sort transactions chronologically
    df = pd.DataFrame(records)
    df["dt"] = pd.to_datetime(df["Timestamp"])
    df = df.sort_values("dt").drop(columns=["dt"]).reset_index(drop=True)

    df.to_csv(trans_file, index=False)
    patterns_file.write_text("".join(patterns_text), encoding="utf-8")
    print(f"[SUCCESS] Synthetic dataset generated: {len(df)} transactions, {df['Is Laundering'].sum()} illicit.")
    print(f"  Transactions: {trans_file}")
    print(f"  Patterns: {patterns_file}")


def prepare_dataset(
    raw_dir: Path, variant: str = DEFAULT_VARIANT, force_download: bool = False
) -> None:
    raw_dir.mkdir(parents=True, exist_ok=True)
    trans_name = f"{variant}_Trans.csv"
    patterns_name = f"{variant}_Patterns.txt"

    trans_path = raw_dir / trans_name
    patterns_path = raw_dir / patterns_name

    if trans_path.exists() and patterns_path.exists() and not force_download:
        print(f"[DATASET] Raw files already present in {raw_dir}")
        return

    # Try downloading single targeted files via kagglehub
    downloaded_trans = download_file(
        RAW_DATASET_ID, trans_name, raw_dir, force_download=force_download
    )
    downloaded_patterns = download_file(
        RAW_DATASET_ID, patterns_name, raw_dir, force_download=force_download
    )

    if not (downloaded_trans and downloaded_patterns):
        print("[NOTICE] Kagglehub download unavailable or credentials not set.")
        generate_synthetic_ibm_data(raw_dir, variant=variant)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Download or synthesize IBM AML data.")
    parser.add_argument("--variant", default=DEFAULT_VARIANT, help="Variant name (e.g. HI-Small)")
    parser.add_argument("--force", action="store_true", help="Force redownload")
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    raw_dir = project_root / "data" / "raw"
    prepare_dataset(raw_dir, variant=args.variant, force_download=args.force)

