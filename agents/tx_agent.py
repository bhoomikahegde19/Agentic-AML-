"""
Transaction Investigation Agent Node.
Executes deterministic ledger inquiries, detecting structuring (smurfing),
rapid fund movements, historical velocity anomalies, and payment format risks.
"""

from __future__ import annotations

from typing import Dict, Any, List
from agents.schemas import TransactionAgentOutput, AgentFinding
from agents.tools import detect_rapid_movement, detect_structuring, get_behaviour_profile
from agents.llm_client import query_llm_structured


def run_transaction_agent(case_data: Dict[str, Any]) -> TransactionAgentOutput:
    accounts = str(case_data.get("accounts", "")).split("|")
    tx_ids = str(case_data.get("tx_ids", "")).split("|")
    tot_amt = float(case_data.get("total_amount", 0.0))

    # Deterministic Tool Invocations
    rapid_res = detect_rapid_movement(accounts)
    struct_res = detect_structuring(tx_ids)
    profiles = [get_behaviour_profile(acc) for acc in accounts[:3]]

    is_rapid = rapid_res.get("detected", False)
    is_struct = struct_res.get("detected", False)
    mule_count = sum(1 for p in profiles if p.get("is_potential_mule", False))

    indicators = []
    evidence_refs = list(tx_ids[:5])
    if is_struct:
        indicators.append("Structuring: Transactions clustered under $10,000 CTR threshold")
    if is_rapid:
        indicators.append("Rapid Velocity: Transfers occurring in under 2 hours")
    if mule_count > 0:
        indicators.append(f"Mule Behavior: {mule_count} accounts show near 1.0 pass-through ratio")

    def fallback() -> TransactionAgentOutput:
        summary_parts = []
        if is_struct:
            summary_parts.append(f"Detected {struct_res.get('structured_transaction_count')} structured deposits just below reporting limit.")
        if is_rapid:
            summary_parts.append(f"Identified rapid temporal cascading across {len(accounts)} accounts.")
        if not summary_parts:
            summary_parts.append(f"Ledger analysis for ${tot_amt:,.2f} completed across {len(tx_ids)} transactions.")

        summary_text = " ".join(summary_parts)
        return TransactionAgentOutput(
            finding=AgentFinding(
                agent="Transaction Investigation Agent",
                summary=summary_text,
                evidence_refs=evidence_refs,
                indicators=indicators or ["Standard Transaction Volume"],
                confidence=0.88 if (is_struct or is_rapid) else 0.65,
                tool_calls=[
                    {"tool": "detect_rapid_movement", "result": rapid_res},
                    {"tool": "detect_structuring", "result": struct_res},
                ],
            ),
            rapid_movement_detected=is_rapid,
            structuring_detected=is_struct,
            amount_anomaly_score=0.91 if is_struct else 0.55,
            key_transactions=evidence_refs,
        )

    sys_prompt = "You are a Senior AML Transaction Forensics Specialist. Analyze ledger structuring and timing."
    user_prompt = f"Case transactions={len(tx_ids)}, Total=${tot_amt:.2f}. Structuring={is_struct}, Rapid Movement={is_rapid}. Summarize transaction anomalies."

    return query_llm_structured(sys_prompt, user_prompt, TransactionAgentOutput, fallback)

