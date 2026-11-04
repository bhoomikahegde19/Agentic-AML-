<!-- POC knowledge base - to be validated by a domain expert -->
# Stacking and Layering Chains

## Overview
Stacking involves transmitting funds along an extended linear chain of consecutive intermediaries to exhaust statutory lookback periods and impede cross-institutional tracing.

## Graph Signature
- Long linear path: Node A -> Node B -> Node C -> Node D -> Node E.
- Low in-degree (1) and low out-degree (1) for internal path vertices.
- High velocity: each intermediary holds the funds for only hours before initiating the subsequent transfer.

## Indicators
1. Pass-through ratio within [0.95, 1.05] along every intermediary hop.
2. Intermediary accounts frequently registered in diverse jurisdictions or across different banking institutions to break automated inter-bank visibility.
3. Lack of organic transaction activity on intermediate accounts other than relaying the primary sum.

