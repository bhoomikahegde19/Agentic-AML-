<!-- POC knowledge base - to be validated by a domain expert -->
# AML Escalation and Investigation Protocol

## Investigation Workflow
1. Automated Detection: ML/GNN models flag anomalies above threshold (Score >= 0.35).
2. Triage & Risk Scoring:
   - Critical: Total amount > \$100,000 OR multiple typologies detected OR confirmed sanction hit.
   - High: High model confidence, clear pattern (structuring, fan-out, circular flow).
   - Medium: Elevated velocity or pass-through ratio requiring deeper network tracing.
   - Low: Minor behavioral anomaly or isolated threshold breach.
3. Decision Protocol:
   - File SAR / STR: Overwhelming evidence of illicit coordination, verified typologies, high confidence.
   - Escalate to Compliance Officer / FIU: Confirmed high-severity organized network.
   - Close Alert: Legitimate commercial reason validated, benign seasonal peak, low model confidence without network corroboration.
   - Route to Human Queue: Ambiguous signals, model discrepancy (XGB vs GNN conflict), borderline confidence (0.45 <= confidence <= 0.75).

