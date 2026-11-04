"""
End-to-End Pipeline Runner for Agentic AML.
Orchestrates:
1. Dataset acquisition & synthesis (data/download.py)
2. Ground-truth pattern parsing (data/parse_patterns.py)
3. Chronological feature engineering & NetworkX graph creation (data/preprocess.py)
4. Detection model training: XGBoost baseline & PyTorch GNN edge classifier (models/train_baseline.py, models/train_gnn.py)
5. Explainability attributions (models/explain.py)
6. Alert case generation & clustering (models/alert_generator.py)
7. Multi-agent case caching across all diverse typologies (agents/orchestrator.py)
8. Multi-layer evaluation & metrics synthesis (evaluation/evaluate.py)
9. Automated unit test suite execution (pytest tests/)
Supports --skip-train, --eval, and --live flags.
"""

from __future__ import annotations

import argparse
import subprocess
import sys
import time
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent
PYTHON_EXE = sys.executable


def run_step(step_name: str, cmd_args: list[str]) -> bool:
    print("\n" + "=" * 65)
    print(f"  RUNNING: {step_name}")
    print("=" * 65)
    t0 = time.time()
    res = subprocess.run([PYTHON_EXE] + cmd_args, cwd=PROJECT_ROOT)
    elapsed = time.time() - t0
    if res.returncode != 0:
        print(f"[FAILED] {step_name} exited with error code {res.returncode} after {elapsed:.2f}s")
        return False
    print(f"[COMPLETED] {step_name} succeeded in {elapsed:.2f}s")
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Run complete Agentic AML pipeline.")
    parser.add_argument("--skip-train", action="store_true", help="Skip model training and use cached weights")
    parser.add_argument("--eval", action="store_true", help="Run only the evaluation suite")
    parser.add_argument("--test-only", action="store_true", help="Run only the pytest suite")
    args = parser.parse_args()

    t_start = time.time()
    print("*" * 65)
    print("  AGENTIC AML: Full Pipeline Execution")
    print("  DSCE Bangalore | Major Project POC")
    print("*" * 65)

    if args.test_only:
        run_step("Pytest Suite", ["-m", "pytest", "tests"])
        return

    if args.eval:
        run_step("Evaluation Suite", ["evaluation/evaluate.py"])
        return

    # Step 1: Download / synthesize data
    if not run_step("Dataset Ingestion", ["data/download.py"]):
        sys.exit(1)

    # Step 2: Parse patterns
    if not run_step("Ground-Truth Pattern Parser", ["data/parse_patterns.py"]):
        sys.exit(1)

    # Step 3: Feature engineering and graph building
    if not run_step("Feature Engineering & Graph Builder", ["data/preprocess.py"]):
        sys.exit(1)

    # Step 4: Model training (unless skipped)
    if not args.skip_train:
        if not run_step("Baseline Models Training (XGBoost/RF/LR)", ["models/train_baseline.py"]):
            sys.exit(1)
        if not run_step("Graph Neural Network Training (PyTorch Edge GNN)", ["models/train_gnn.py"]):
            sys.exit(1)
        if not run_step("Explainability Attributions (SHAP)", ["models/explain.py"]):
            sys.exit(1)

    # Step 5: Alert case clustering
    if not run_step("Alert Generation & Case Clustering", ["models/alert_generator.py"]):
        sys.exit(1)

    # Step 6: Multi-agent case caching
    if not run_step("Multi-Agent Investigation Precompute & Cache", ["agents/orchestrator.py"]):
        sys.exit(1)

    # Step 7: Full evaluation
    if not run_step("Comprehensive Evaluation Suite", ["evaluation/evaluate.py"]):
        sys.exit(1)

    # Step 8: Unit tests
    if not run_step("Pytest Validation Suite", ["-m", "pytest", "tests"]):
        sys.exit(1)

    total_time = time.time() - t_start
    print("\n" + "*" * 65)
    print(f"  ALL PIPELINE STEPS COMPLETED SUCCESSFULLY IN {total_time:.2f}s!")
    print("  Launch the web app with: python dashboard/run.py")
    print("*" * 65)


if __name__ == "__main__":
    main()

