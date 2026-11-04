"""
Pydantic Schemas for Multi-Agent Investigation Layer.
Enforces strict structured outputs across all agent nodes and final case dossiers.
"""

from __future__ import annotations

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


class AgentFinding(BaseModel):
    agent: str = Field(..., description="Name of the reporting agent")
    summary: str = Field(..., description="Executive interpretation of findings")
    evidence_refs: List[str] = Field(default_factory=list, description="IDs of transactions/accounts serving as evidence")
    indicators: List[str] = Field(default_factory=list, description="Observed AML red flags and behavioral tags")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence in finding")
    tool_calls: List[Dict[str, Any]] = Field(default_factory=list, description="Deterministic tools invoked and parameters")


class TriageOutput(BaseModel):
    case_id: str
    priority: str = Field(..., description="CRITICAL, HIGH, MEDIUM, LOW")
    primary_risk_driver: str
    run_transaction_agent: bool = True
    run_network_agent: bool = True
    triage_finding: AgentFinding


class TransactionAgentOutput(BaseModel):
    finding: AgentFinding
    rapid_movement_detected: bool
    structuring_detected: bool
    amount_anomaly_score: float
    key_transactions: List[str]


class NetworkAgentOutput(BaseModel):
    finding: AgentFinding
    cycles_detected: bool
    fan_in_detected: bool
    fan_out_detected: bool
    bipartite_layering_detected: bool
    num_mule_candidates: int
    connected_accounts: List[str]


class RAGCitation(BaseModel):
    chunk_id: str
    source_doc: str
    title: str
    relevance_score: float
    snippet: str


class ComplianceAgentOutput(BaseModel):
    finding: AgentFinding
    matched_typologies: List[str]
    violated_rules: List[str]
    regulatory_citations: List[RAGCitation]
    recommended_policy: str


class CaseDossier(BaseModel):
    case_id: str
    timestamp: str
    priority: str
    status: str  # AUTO_ESCALATED, AUTO_CLOSED, PENDING_HUMAN_REVIEW, SAR_FILED
    risk_score: float
    risk_level: str  # CRITICAL, HIGH, MEDIUM, LOW
    accounts_involved: List[str]
    transactions_involved: List[str]
    total_amount_usd: float
    time_span_hours: float
    matched_typologies: List[str]
    evidence_items: List[Dict[str, Any]]
    rag_citations: List[RAGCitation]
    sar_narrative: str
    risk_reasoning: str
    composite_confidence: float
    confidence_breakdown: Dict[str, float]
    routing_reason: str
    agent_findings: Dict[str, Any]
    shap_reasons: List[Dict[str, Any]]
    gnn_explanation: Dict[str, Any]
    llm_offline_mode: bool = False

