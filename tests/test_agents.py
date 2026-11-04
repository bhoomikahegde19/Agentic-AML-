"""
Unit tests for Multi-Agent schemas, deterministic fallback, and confidence routing.
"""

from pathlib import Path
import pytest
from agents.schemas import AgentFinding, CaseDossier, TriageOutput
from agents.triage_agent import run_triage_agent
from agents.summary_agent import compute_composite_confidence


def test_agent_finding_schema_validation():
    finding = AgentFinding(
        agent="Test Agent",
        summary="Testing schema validation.",
        evidence_refs=["TX_0001", "ACC_0002"],
        indicators=["Structuring"],
        confidence=0.85,
        tool_calls=[{"tool": "test_tool"}],
    )
    assert finding.confidence == 0.85
    assert len(finding.evidence_refs) == 2


def test_triage_agent_deterministic_priority():
    # Case with extreme amount and high score must be CRITICAL
    critical_case = {
        "case_id": "TEST_CASE_01",
        "total_amount": 150000.0,
        "max_score": 0.95,
        "num_accounts": 4,
        "typology_hint": "BIPARTITE_LAYERING",
    }
    out = run_triage_agent(critical_case)
    assert out.priority == "CRITICAL"
    assert out.run_transaction_agent is True
    assert out.run_network_agent is True

    # Benign low score case must be LOW
    low_case = {
        "case_id": "TEST_CASE_02",
        "total_amount": 500.0,
        "max_score": 0.20,
        "num_accounts": 1,
        "typology_hint": "BENIGN",
    }
    low_out = run_triage_agent(low_case)
    assert low_out.priority == "LOW"


def test_confidence_routing_signal_conflict_to_human():
    # If XGBoost predicts 0.75 and GNN predicts 0.25 (signal conflict)
    conf, breakdown, reason = compute_composite_confidence(
        model_score=0.50,
        xgb_score=0.75,
        gnn_score=0.25,
        tx_confidence=0.8,
        net_confidence=0.5,
        comp_confidence=0.7,
        num_evidence=2,
        typology="BORDERLINE_SUSPICION",
    )
    assert "Human Investigator" in reason

