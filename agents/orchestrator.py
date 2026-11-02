"""
Multi-Agent Orchestrator Node.
Executes the full agentic investigation graph matching the project system architecture.
Supports synchronous execution, real-time Server-Sent Events (SSE) streaming,
step-by-step JSONL tracing, and pre-computing cached dossiers for seamless demo presentation.
"""

from __future__ import annotations

import json
import sys
import time
from datetime import datetime
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from typing import Dict, Any, Generator, Optional, List
import pandas as pd

from agents.schemas import CaseDossier
from agents.triage_agent import run_triage_agent
from agents.tx_agent import run_transaction_agent
from agents.network_agent import run_network_agent
from agents.compliance_agent import run_compliance_agent
from agents.summary_agent import run_summary_agent
from agents.config import settings

PROJECT_ROOT = Path(__file__).resolve().parent.parent
CASES_DIR = PROJECT_ROOT / "agents" / "outputs" / "cases"
LOGS_DIR = PROJECT_ROOT / "agents" / "outputs"


def _log_trace(event_type: str, data: Dict[str, Any]) -> None:
    LOGS_DIR.mkdir(parents=True, exist_ok=True)
    trace_path = LOGS_DIR / "agent_trace.jsonl"
    entry = {
        "timestamp": datetime.now().isoformat(),
        "event_type": event_type,
        "data": data,
    }
    with open(trace_path, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry) + "\n")


def investigate_case(case_data: Dict[str, Any]) -> CaseDossier:
    """Executes the full multi-agent investigation pipeline for a given suspicious alert."""
    case_id = case_data.get("case_id", "UNKNOWN")
    _log_trace("PIPELINE_START", {"case_id": case_id})

    # 1. Triage Agent
    t0 = time.time()
    triage_out = run_triage_agent(case_data)
    _log_trace("TRIAGE_COMPLETE", {"case_id": case_id, "priority": triage_out.priority, "latency": round(time.time() - t0, 3)})

    # 2. Parallel Investigation (Transaction & Network Agents)
    t1 = time.time()
    tx_out = run_transaction_agent(case_data)
    net_out = run_network_agent(case_data)
    _log_trace("INVESTIGATION_COMPLETE", {
        "case_id": case_id,
        "rapid_movement": tx_out.rapid_movement_detected,
        "structuring": tx_out.structuring_detected,
        "cycles": net_out.cycles_detected,
        "latency": round(time.time() - t1, 3),
    })

    # 3. Compliance Agent (Rules + RAG)
    t2 = time.time()
    comp_out = run_compliance_agent(
        case_data,
        tx_finding=tx_out.model_dump(),
        net_finding=net_out.model_dump(),
    )
    _log_trace("COMPLIANCE_COMPLETE", {
        "case_id": case_id,
        "typologies": comp_out.matched_typologies,
        "policy": comp_out.recommended_policy,
        "latency": round(time.time() - t2, 3),
    })

    # 4. Case Summary & Confidence / Routing Check
    t3 = time.time()
    dossier = run_summary_agent(case_data, triage_out, tx_out, net_out, comp_out)
    _log_trace("SUMMARY_COMPLETE", {
        "case_id": case_id,
        "status": dossier.status,
        "composite_confidence": dossier.composite_confidence,
        "latency": round(time.time() - t3, 3),
    })

    # Save cached file
    CASES_DIR.mkdir(parents=True, exist_ok=True)
    out_file = CASES_DIR / f"{case_id}.json"
    out_file.write_text(dossier.model_dump_json(indent=2), encoding="utf-8")
    return dossier


def investigate_case_stream(case_data: Dict[str, Any]) -> Generator[str, None, None]:
    """Yields Server-Sent Events (SSE) representing agent execution progress in real time."""
    case_id = case_data.get("case_id", "UNKNOWN")

    def _sse_evt(event: str, payload: Dict[str, Any]) -> str:
        return f"event: {event}\ndata: {json.dumps(payload)}\n\n"

    yield _sse_evt("status", {"message": f"Initiating multi-agent investigation for {case_id}...", "step": 0})
    time.sleep(0.3)

    # Step 1: Triage
    yield _sse_evt("agent_start", {"agent": "Triage Agent", "step": 1})
    time.sleep(0.4)
    triage_out = run_triage_agent(case_data)
    yield _sse_evt("agent_finding", {
        "agent": "Triage Agent",
        "finding": triage_out.triage_finding.model_dump(),
        "priority": triage_out.priority,
        "step": 1,
    })

    # Step 2: Transaction Agent
    yield _sse_evt("agent_start", {"agent": "Transaction Investigation Agent", "step": 2})
    time.sleep(0.4)
    tx_out = run_transaction_agent(case_data)
    yield _sse_evt("agent_finding", {
        "agent": "Transaction Investigation Agent",
        "finding": tx_out.finding.model_dump(),
        "structuring": tx_out.structuring_detected,
        "step": 2,
    })

    # Step 3: Network Agent
    yield _sse_evt("agent_start", {"agent": "Network Investigation Agent", "step": 3})
    time.sleep(0.4)
    net_out = run_network_agent(case_data)
    yield _sse_evt("agent_finding", {
        "agent": "Network Investigation Agent",
        "finding": net_out.finding.model_dump(),
        "cycles": net_out.cycles_detected,
        "step": 3,
    })

    # Step 4: Compliance Agent + RAG
    yield _sse_evt("agent_start", {"agent": "AML Compliance Agent", "step": 4})
    time.sleep(0.4)
    comp_out = run_compliance_agent(
        case_data,
        tx_finding=tx_out.model_dump(),
        net_finding=net_out.model_dump(),
    )
    yield _sse_evt("agent_finding", {
        "agent": "AML Compliance Agent",
        "finding": comp_out.finding.model_dump(),
        "matched_typologies": comp_out.matched_typologies,
        "step": 4,
    })

    # Step 5: Summary & Final Decision
    yield _sse_evt("agent_start", {"agent": "Case Summary Agent", "step": 5})
    time.sleep(0.4)
    dossier = run_summary_agent(case_data, triage_out, tx_out, net_out, comp_out)
    
    # Save cache
    CASES_DIR.mkdir(parents=True, exist_ok=True)
    out_file = CASES_DIR / f"{case_id}.json"
    out_file.write_text(dossier.model_dump_json(indent=2), encoding="utf-8")

    yield _sse_evt("complete", {
        "dossier": dossier.model_dump(),
        "status": dossier.status,
        "risk_score": dossier.risk_score,
        "routing_reason": dossier.routing_reason,
        "step": 6,
    })


def precompute_and_cache_all_cases() -> int:
    """Pre-computes and caches dossiers for all generated alert cases."""
    print("[PRECOMPUTE] Pre-computing and caching multi-agent investigations...")
    alerts_path = PROJECT_ROOT / "models" / "outputs" / "alerts.parquet"
    if not alerts_path.exists():
        alerts_path = PROJECT_ROOT / "models" / "outputs" / "alerts.csv"

    if alerts_path.suffix == ".parquet":
        alerts_df = pd.read_parquet(alerts_path)
    else:
        alerts_df = pd.read_csv(alerts_path)

    CASES_DIR.mkdir(parents=True, exist_ok=True)
    cached_count = 0

    for _, row in alerts_df.iterrows():
        case_data = row.to_dict()
        case_id = case_data.get("case_id")
        dossier = investigate_case(case_data)
        cached_count += 1
        print(f"  [{cached_count}/{len(alerts_df)}] Cached {case_id} -> {dossier.status} ({dossier.risk_level}, Conf: {dossier.composite_confidence})")

    print(f"[SUCCESS] Successfully pre-computed {cached_count} case dossiers in {CASES_DIR}")
    return cached_count


if __name__ == "__main__":
    precompute_and_cache_all_cases()
