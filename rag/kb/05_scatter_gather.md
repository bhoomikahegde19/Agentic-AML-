<!-- POC knowledge base - to be validated by a domain expert -->
# Scatter-Gather (Bipartite Layering Funnel)

## Overview
Scatter-Gather is a compound layering topology combining dispersion (scattering) with subsequent consolidation (gathering).
Funds move from an origin account -> spread across intermediary buffer accounts -> reconsolidate into a final beneficiary account.

## Topology Signature
- Layer 1 (Scatter): Origin node O radiates outward to intermediate nodes {M1, M2, ..., Mk}.
- Layer 2 (Gather): Intermediate nodes {M1, M2, ..., Mk} transmit matching or slightly degraded amounts into target node D.
- Intermediate nodes act purely as conduits and hold near-zero residual balance.

## Key Indicators
1. Symmetrical bipartite graph structure between sender, conduits, and sink.
2. Intermediary transit latency: funds reside in conduit accounts for less than 24 hours.
3. Retention attrition: 2% to 5% loss across intermediate nodes, consistent with mule commissions.
4. Absence of economic rationale for splitting and immediately recombining funds.

