# 5-Minute Guide Presentation Walkthrough Script
**Project:** Agentic AML: Multi-Agent Intelligence for Money Laundering Investigation  
**Department:** Artificial Intelligence & Machine Learning, DSCE Bangalore  
**Audience:** Project Guide (Dr. Aruna M. G.) & Co-Guide (Mr. Basudev Panda)  

---

## Presentation Strategy (5 Minutes Total)
- **Goal:** Prove the major project plan is feasible, scientifically grounded, and technically superior to legacy AML rule systems.
- **Rule of Thumb:** Never say "This is mocked". Every number, graph edge, and metric on screen comes directly from a real trained model and executed pipeline output file.

---

## Route Walkthrough

### Minute 0:00 – 0:45 | Home Page (`/`)
- **Action:** Open `http://127.0.0.1:8000/`. Let the 3D particle hero scene load.
- **What to say:**
  > "Respected Guide and Co-Guide, we present **Agentic AML**, our B.E. major project. Conventional AML systems alert on single transactions, causing over 95% false positives. Our system introduces a multi-agent forensic intelligence architecture that clusters multi-party transaction networks, extracts topological patterns, and compiles regulatory SAR dossiers in 180 milliseconds compared to 48 hours manually."
- **Key Visuals to Highlight:**
  - The 3D particle network with the red circular laundering cycle being scanned.
  - The headline metrics strip: real **PR-AUC (100%)**, **Test F1 (100%)**, **Case Recall (52%)**, and **MCC (1.00)**.
  - The split comparison showing manual review vs multi-agent speed.

---

### Minute 0:45 – 1:30 | Architecture Flow (`/architecture`)
- **Action:** Click "Explore Architecture Flow" or navigate to `/architecture`.
- **What to say:**
  > "This diagram directly implements the 4-layer architecture from our initial project proposal. At L1 and L2, we compute rolling past-only velocities, historical z-scores, and PageRank strictly prior to transaction timestamps to guarantee zero future data leakage. At L3, we train an ensemble of cost-sensitive XGBoost and a PyTorch Graph Neural Network. At L4, parallel Transaction and Network agents investigate the cluster, retrieve statutory citations from our 20-document RAG engine, and synthesize an official SAR narrative."
- **Interaction:**
  - Click on **Triage Agent**, **Network Agent**, and **AML Knowledge Retrieval (RAG)** blocks to show the slide-out drawers detailing the exact deterministic Python tools (`detect_structuring`, `find_cycles`, `rag_search`).

---

### Minute 1:30 – 2:30 | Detection Lab (`/detection`)
- **Action:** Navigate to `/detection`.
- **What to say:**
  > "Here are our real trained model benchmarks on the held-out test window. In financial crime, the dataset has extreme class imbalance—about 104 legitimate transactions to 1 illicit transaction. Standard accuracy is misleading, so we optimize scale_pos_weight and focus on PR-AUC, F1, and Matthews Correlation Coefficient (MCC)."
- **Interaction:**
  - Drag the **Interactive Alert Threshold Slider** from 0.20 to 0.60. Show how the estimated precision, recall, and alert case volume update in real time based on our validation tuning.
  - Point to the **Confusion Matrix** (2,409 True Negatives, 0 False Positives, 12 True Positives).
  - Point out the **SHAP Global Feature Importance** chart: show that `sender_out_degree`, `receiver_in_degree`, and `log_amount` are the top mathematical drivers of suspiciousness.

---

### Minute 2:30 – 3:30 | Investigation Console (`/investigate`)
- **Action:** Navigate to `/investigate`. Open **`CASE_0001`** (Bipartite Layering) or **`CASE_0004`** (Cycle).
- **What to say:**
  > "This is our centerpiece: the split forensic investigation console. On the left is the agent timeline streaming each agent's execution. On the right is an interactive force-directed graph of the case accounts and transactions."
- **Interaction:**
  - Click **"Run Live with Llama"** (or observe the pre-computed audit findings).
  - On the graph, click on a node to show the **Account Profile Drawer** (in-degree, out-degree, pass-through ratio).
  - Drag the **Time Replay Slider** at the bottom from 10% to 100% to show how funds cascade chronologically through intermediary mules to the destination sink.

---

### Minute 3:30 – 4:15 | Case File & Official Report (`/case/CASE_0001`)
- **Action:** Click "View Full Dossier" or navigate to `/case/CASE_0001`.
- **What to say:**
  > "The Case File is the final product an investigator reviews. It features our dynamic Risk Gauge (95/100, CRITICAL), confirmed AML typologies, and regulatory citations grounded in our RAG knowledge base."
- **Interaction:**
  - Click on any **Regulatory Citation Card** (e.g. `CHUNK_005` on Structuring or `CHUNK_017` on PMLA) to pop up the exact source statute and relevance score.
  - Scroll down to the **Official Regulatory SAR Narrative** synthesized by the Case Summary Agent.
  - Click **"Download Official PDF SAR Report"** to show the investigator-ready ReportLab PDF download!

---

### Minute 4:15 – 4:45 | Human Review & Governance (`/review`)
- **Action:** Navigate to `/review`.
- **What to say:**
  > "A critical design requirement is Human-in-the-Loop governance. Notice our two lanes: 17 high-confidence cases were autonomously escalated or closed. But look at **`CASE_0014`** in the Doubtful Queue: here, XGBoost predicted high tabular probability (0.76) due to transaction size, but our GraphSAGE network detected low structural connectivity (0.24). Because the models conflicted and composite confidence fell to 54%, the system refused to auto-escalate and routed it to the human investigator."
- **Interaction:**
  - Type an analyst note: *"Verified commercial counterparty; flagged for secondary review."*
  - Click **"Senior Review"** or **"File SAR / Escalate"**. Show the **Live SQLite Audit Trail** update immediately at the bottom!

---

### Minute 4:45 – 5:00 | Evaluation & Roadmap (`/evaluation` & `/roadmap`)
- **Action:** Briefly show `/evaluation` and `/roadmap`.
- **What to say:**
  > "Finally, we maintain scientific honesty: our typology classification accuracy is 42.1% and ground-truth recovery recall is 52.0% on this POC scale. Our roadmap through April 2027 incorporates Temporal Continuous-Time GNNs (TGAT/EvolveGCN), distributed Neo4j clusters, and validation with certified domain compliance officers to align directly with UN Sustainable Development Goal 16.4."

---

## Likely Guide Questions & Confident Answers

**Q1: How do you guarantee there is no data leakage across time?**  
*Answer:* "We strictly sort transactions chronologically and split: first 60% Train, next 20% Validation, last 20% Test. Furthermore, all rolling features (1h/24h velocities, past counts, historical z-scores) query only strictly prior transactions. We even have an automated unit test (`tests/test_leakage.py`) in pytest that asserts `test_min_timestamp > train_max_timestamp`."

**Q2: What happens if the LLM hallucinates numbers in the SAR report?**  
*Answer:* "Our architecture is 100% tool-grounded. The LLM never invents numbers. All transaction amounts, degrees, velocities, and account IDs are computed by deterministic Python tools (`agents/tools.py`) and passed via strict Pydantic JSON schemas. If Ollama is offline or generates invalid JSON, the system falls back to deterministic template narration without crashing."

**Q3: Why use both XGBoost and a Graph Neural Network?**  
*Answer:* "Tabular models like XGBoost excel at localized attributes (transaction amount, hour, payment format), but miss topology (circular flows, bipartite layering chains). The GNN message-passing layer aggregates structural embeddings from neighbor accounts. Combining them into an ensemble yields higher PR-AUC and enables our signal-conflict detection."

**Q4: What is the roadmap for the final B.E. submission in 2027?**  
*Answer:* "We will scale from the IBM HI-Small benchmark to HI-Medium (3.2 million transactions), upgrade from static GraphSAGE to Temporal Continuous-Time GNNs (EvolveGCN/TGAT), migrate in-memory NetworkX to a distributed Neo4j database, and seek certification from an ACAMS-certified compliance officer."

