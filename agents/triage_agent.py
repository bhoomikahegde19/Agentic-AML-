"""
Triage Agent Node.
Evaluates incoming suspicious alerts, assigns priority levels (CRITICAL/HIGH/MEDIUM/LOW),
and routes investigation workload to downstream specialized agents.
"""

from __future__ import annotations

from typing import Dict, Any, List
from agents.schemas import TriageOutput, AgentFinding
from agents.llm_client import query_llm_structured


def run_triage_agent(case_data: Dict[str, Any]) -> TriageOutput:
    case_id = case_data.get("case_id", "UNKNOWN")
    score = float(case_data.get("max_score", 0.5))
    amount = float(case_data.get("total_amount", 0.0))
    num_accs = int(case_data.get("num_accounts", 1))
    typology_hint = str(case_data.get("typology_hint", ""))

    # Deterministic triage evaluation
    if amount >= 100000 or (score >= 0.90 and num_accs >= 3):
        priority = "CRITICAL"
        reason = f"Extreme aggregate transaction exposure (${amount:,.2f}) with high illicit probability ({score:.2f})."
    elif score >= 0.80 or num_accs >= 3:
        priority = "HIGH"
        reason = f"Multi-party network cluster ({num_accs} entities) with elevated illicit score ({score:.2f})."
    elif score >= 0.45:
        priority = "MEDIUM"
        reason = f"Moderate anomaly score ({score:.2f}) near decision threshold requiring verification."
    else:
        priority = "LOW"
        reason = f"Low anomaly score ({score:.2f}) - candidate for rapid false-positive closure."

    run_tx = True
    run_net = (num_accs >= 2) or ("FAN" in typology_hint or "CYCLE" in typology_hint or "LAYERING" in typology_hint)

    def fallback() -> TriageOutput:
        return TriageOutput(
            case_id=case_id,
            priority=priority,
            primary_risk_driver=reason,
            run_transaction_agent=run_tx,
            run_network_agent=run_net,
            triage_finding=AgentFinding(
                agent="Triage Agent",
                summary=f"Case classified as {priority} priority. {reason}",
                evidence_refs=[case_id],
                indicators=[f"Priority:{priority}", f"Amount:${amount:,.0f}", f"Entities:{num_accs}"],
                confidence=0.92,
                tool_calls=[{"tool": "triage_rule_engine", "priority": priority}],
            ),
        )

    sys_prompt = "You are an AML Triage Specialist. Classify alert priority and specify routing instructions."
    user_prompt = f"Case {case_id}: Total Amount=${amount:.2f}, Max Score={score:.4f}, Accounts={num_accs}, Typology Hint={typology_hint}. Justify priority {priority}."

    return query_llm_structured(sys_prompt, user_prompt, TriageOutput, fallback)

