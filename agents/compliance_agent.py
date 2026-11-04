"""
AML Compliance Agent Node.
Maps detected forensic indicators to statutory typologies, rulebooks (rules.yaml),
and regulatory frameworks via the RAG knowledge retrieval engine.
"""

from __future__ import annotations

from pathlib import Path
from typing import Dict, Any, List
import yaml

from agents.schemas import ComplianceAgentOutput, AgentFinding, RAGCitation
from rag.index import rag_search
from agents.llm_client import query_llm_structured

PROJECT_ROOT = Path(__file__).resolve().parent.parent
RULES_PATH = PROJECT_ROOT / "agents" / "rules.yaml"


def _load_rules() -> List[Dict[str, Any]]:
    if RULES_PATH.exists():
        data = yaml.safe_load(RULES_PATH.read_text(encoding="utf-8"))
        return data.get("rules", [])
    return []


def run_compliance_agent(
    case_data: Dict[str, Any],
    tx_finding: Dict[str, Any],
    net_finding: Dict[str, Any],
) -> ComplianceAgentOutput:
    typology_hint = str(case_data.get("typology_hint", ""))
    tot_amt = float(case_data.get("total_amount", 0.0))
    rules = _load_rules()

    # RAG Retrieval based on observed case context
    query = f"AML typology red flags for {typology_hint} structuring layering SAR filing criteria"
    rag_hits = rag_search(query, top_k=3)

    citations = [
        RAGCitation(
            chunk_id=h["chunk_id"],
            source_doc=h["source_doc"],
            title=h["title"],
            relevance_score=h["score"],
            snippet=h["text"][:180] + "...",
        )
        for h in rag_hits
    ]

    # Map matched typologies & rules
    matched_typologies = []
    violated_rules = []

    if "STRUCTURING" in typology_hint or tx_finding.get("structuring_detected"):
        matched_typologies.append("STRUCTURING / SMURFING")
        violated_rules.append("RULE_STRUCT_01 (BSA CTR Evasion / PMLA Section 12)")

    if "CYCLE" in typology_hint or net_finding.get("cycles_detected"):
        matched_typologies.append("CIRCULAR FLOW / ROUND-TRIPPING")
        violated_rules.append("RULE_CYCLE_01 (Fictitious Trade / Round-Tripping)")

    if "FAN_OUT" in typology_hint or net_finding.get("fan_out_detected"):
        matched_typologies.append("RAPID FAN-OUT DISPERSION")
        violated_rules.append("RULE_FAN_OUT_01 (Rapid Mule Dispersal)")

    if "SCATTER_GATHER" in typology_hint:
        matched_typologies.append("SCATTER-GATHER BIPARTITE FUNNEL")
        violated_rules.append("RULE_SCATTER_GATHER_01 (Layering Conduits)")

    if "BIPARTITE" in typology_hint or net_finding.get("bipartite_layering_detected"):
        matched_typologies.append("BIPARTITE MULTI-TIER LAYERING")
        violated_rules.append("RULE_BIPARTITE_01 (Layering Insulation)")

    if tot_amt >= 100000:
        violated_rules.append("RULE_HIGH_VALUE_01 (Mandatory Senior Review)")

    if not matched_typologies:
        matched_typologies.append("BENIGN_TRANSACTION_PATTERN" if "BENIGN" in typology_hint else "SUSPICIOUS_VELOCITY_ANOMALY")

    rec_policy = "FILE_SAR_AND_ESCALATE" if (len(matched_typologies) > 0 and "BENIGN" not in matched_typologies[0]) else "CLOSE_FALSE_POSITIVE"

    def fallback() -> ComplianceAgentOutput:
        summary_text = (
            f"Compliance review matched {len(matched_typologies)} statutory typologies: {', '.join(matched_typologies)}. "
            f"Identified {len(violated_rules)} regulatory rule breaches. Recommended Policy: {rec_policy}."
        )
        return ComplianceAgentOutput(
            finding=AgentFinding(
                agent="AML Compliance Agent",
                summary=summary_text,
                evidence_refs=violated_rules,
                indicators=[f"Typology:{t}" for t in matched_typologies],
                confidence=0.91,
                tool_calls=[{"tool": "rag_search", "query": query, "hits": len(rag_hits)}],
            ),
            matched_typologies=matched_typologies,
            violated_rules=violated_rules,
            regulatory_citations=citations,
            recommended_policy=rec_policy,
        )

    sys_prompt = "You are a Chief AML Compliance Officer. Evaluate typology mappings and cite regulatory references."
    user_prompt = f"Case Typology={typology_hint}, Amount=${tot_amt:.2f}, Matched={matched_typologies}. Validate SAR filing requirements."

    return query_llm_structured(sys_prompt, user_prompt, ComplianceAgentOutput, fallback)

