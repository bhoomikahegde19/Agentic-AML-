"""
Parser for IBM AML Patterns file (e.g. HI-Small_Patterns.txt).
Extracts ground-truth laundering cases, typologies, and associated transaction signatures.
Outputs data/processed/laundering_cases.csv for typology agent evaluation and case recall.
"""

from __future__ import annotations

import argparse
import re
from pathlib import Path
from typing import List, Dict, Any
import pandas as pd


def parse_patterns(patterns_path: Path, output_path: Path) -> pd.DataFrame:
    print(f"[PARSING] Reading patterns from {patterns_path}...")
    if not patterns_path.exists():
        raise FileNotFoundError(f"Patterns file not found: {patterns_path}")

    cases: List[Dict[str, Any]] = []
    current_case: Dict[str, Any] = {}
    current_rows: List[List[str]] = []
    case_idx = 1

    with open(patterns_path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue

            if line.startswith("BEGIN LAUNDERING ATTEMPT"):
                # Extract typology if present: "BEGIN LAUNDERING ATTEMPT - <TYPOLOGY>"
                parts = line.split("-")
                typology = parts[1].strip() if len(parts) > 1 else "UNKNOWN"
                current_case = {
                    "case_id": f"CASE_{case_idx:04d}",
                    "typology": typology,
                }
                current_rows = []
            elif line.startswith("END LAUNDERING ATTEMPT"):
                if current_case and current_rows:
                    # Parse rows
                    accounts = set()
                    timestamps = []
                    amounts = []
                    for row in current_rows:
                        # IBM format: Timestamp, From Bank, Account, To Bank, Account.1, Amount Received, Receiving Currency, Amount Paid, Payment Currency, Payment Format, Is Laundering
                        tokens = [t.strip() for t in row.split(",")]
                        if len(tokens) >= 5:
                            timestamps.append(tokens[0])
                            accounts.add(tokens[2])  # sender
                            accounts.add(tokens[4])  # receiver
                            try:
                                amounts.append(float(tokens[5]))
                            except (ValueError, IndexError):
                                pass

                    timestamps.sort()
                    current_case["num_transactions"] = len(current_rows)
                    current_case["total_amount"] = round(sum(amounts), 2)
                    current_case["start_time"] = timestamps[0] if timestamps else ""
                    current_case["end_time"] = timestamps[-1] if timestamps else ""
                    current_case["accounts"] = "|".join(sorted(list(accounts)))
                    current_case["num_accounts"] = len(accounts)
                    cases.append(current_case)
                    case_idx += 1
                current_case = {}
                current_rows = []
            else:
                current_rows.append(line)

    df_cases = pd.DataFrame(cases)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    df_cases.to_csv(output_path, index=False)
    print(f"[SUCCESS] Parsed {len(df_cases)} ground-truth laundering cases into {output_path}")
    print(df_cases["typology"].value_counts())
    return df_cases


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Parse IBM AML laundering patterns.")
    parser.add_argument(
        "--input",
        default="data/raw/HI-Small_Patterns.txt",
        help="Input patterns file path",
    )
    parser.add_argument(
        "--output",
        default="data/processed/laundering_cases.csv",
        help="Output CSV path",
    )
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    in_path = project_root / args.input
    out_path = project_root / args.output
    parse_patterns(in_path, out_path)

