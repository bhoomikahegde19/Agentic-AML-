# Project Execution Plan: Agentic AML Proof of Concept (POC)

**Project Title:** Agentic AML: Multi-Agent Intelligence for Money Laundering Investigation  
**Institution:** Dayananda Sagar College of Engineering (DSCE), Bangalore  
**Department:** Artificial Intelligence & Machine Learning (AI&ML)  
**Students:** Aditya B Rawanawar, Bhoomika Hegde, Jayashreedevi K T, Manasa M  
**Guides:** Dr. Aruna M. G. (Guide), Mr. Basudev Panda (Co-Guide)  

---

## 1. System Architecture & Component Mapping

```
                                      +------------------------+
                                      | IBM Transactions Data  |
                                      +-----------+------------+
                                                  |
                                                  v
                                      +------------------------+
                                      |  Data Prep & Feature   |
                                      |   Engine (L1, L2)      |
                                      +-----------+------------+
                                                  |
                                                  v
                                      +------------------------+
                                      |   Detection Models     |
                                      | (XGBoost + GNN Layer)  |
                                      +-----------+------------+
                                                  |
                                                  v
                                      +------------------------+
                                      | Suspicious Alerts (L3) |
                                      +-----------+------------+
                                                  |
                                                  v
                                      +------------------------+
                                      |      Triage Agent      |
                                      +-----+------------+-----+
                                            |            |
                     +----------------------+            +----------------------+
                     |                                                          |
                     v                                                          v
        +-------------------------+                                +-------------------------+
        | Transaction Agent (L4)  |                                |   Network Agent (L4)    |
        | - Behavioural anomalies |                                | - Path tracing & cycles |
        | - Rapid movement        |                                | - Fan-in / Fan-out      |
        | - Structuring           |                                | - Community structure   |
        +------------+------------+                                +------------+------------+
                     |                                                          |
                     +----------------------+            +----------------------+
                                            |            |
                                            v            v
                                      +------------------------+
                                      |    RAG Engine (KB)     |
                                      | FATF, Typologies, PMLA |
                                      +-----------+------------+
                                                  |
                                                  v
                                      +------------------------+
                                      | Compliance Agent (L4)  |
                                      | Typology mapping/rules |
                                      +-----------+------------+
                                                  |
                                                  v
                                      +------------------------+
                                      |   Case Summary Agent   |
                                      |  SAR narrative, Risk   |
                                      +-----------+------------+
                                                  |
                                                  v
                                      +------------------------+
                                      | Confidence/Doubt Check |
                                      +-----+------------+-----+
                                            |            |
                        High Confidence     |            |  Low Confidence / Ambiguous
                        +-------------------+            +--------------------+
                        |                                                     |
                        v                                                     v
          +----------------------------+                        +----------------------------+
          |       Final Decision       |                        |  Human Investigator Queue  |
          |  (Auto-Escalate / Close)   |                        |  (Approve / SAR / Escalate)|
          +----------------------------+                        +-------------+--------------+
                                                                              |
                                                                              v
                                                                +----------------------------+
                                                                |       Final Decision       |
                                                                +----------------------------+
```

---

## 2. Directory Structure

```
Agentic AML/
├── PLAN.md                     # This blueprint and milestone tracker
├── README.md                   # Setup, architecture, runbook, troubleshooting
├── DEMO_SCRIPT.md              # 5-minute presentation walkthrough script
├── run_pipeline.py             # End-to-end pipeline runner (--skip-train, --eval, --live)
├── requirements.txt            # Python dependencies
├── .gitignore                  # Gitignore for caches, large files, venv
├── data/
│   ├── download.py             # Kagglehub download script with single-file targeting
│   ├── preprocess.py           # Temporal splitting, currency normalization, feature engineering
│   ├── parse_patterns.py       # Ground-truth parser for HI-Small_Patterns.txt
│   ├── raw/                    # Downloaded raw dataset (gitignored)
│   └── processed/              # Processed CSVs, graph.pkl, ground-truth laundering cases
├── models/
│   ├── train_baseline.py       # XGBoost, RF, Logistic Regression models
│   ├── train_gnn.py            # Graph Neural Network edge classifier (PyTorch/PyG/custom GNN)
│   ├── explain.py              # SHAP feature importance + GNN subgraph explanations
│   ├── alert_generator.py      # Threshold tuning and alert/case clustering
│   └── outputs/                # metrics.json, pr_curve.csv, roc_curve.csv, alerts.parquet, model files
├── agents/
│   ├── config.py               # Hardware detection, model selection, confidence parameters
│   ├── tools.py                # Deterministic investigation tools querying the graph & history
│   ├── rules.yaml              # Regulatory indicators, thresholds, and policy definitions
│   ├── triage_agent.py         # Alert triage & routing logic
│   ├── tx_agent.py             # Transaction investigation agent
│   ├── network_agent.py        # Network topology & fund flow investigator
│   ├── compliance_agent.py     # Typology mapping & regulatory verification agent
│   ├── summary_agent.py        # Case summary & SAR narrative generator
│   ├── orchestrator.py         # Multi-agent graph orchestrator with confidence check
│   └── outputs/
│       └── cases/              # 15+ precomputed, diverse case dossiers (.json)
├── rag/
│   ├── kb/                     # 20 curated AML knowledge base markdown documents
│   └── index.py                # Vector store / chunk retrieval engine with source tracking
├── evaluation/
│   ├── evaluate.py             # Multi-layer evaluation suite (detection, typology, agent, routing)
│   └── outputs/                # evaluation_report.json, typology_confusion.json, ablations.json
├── dashboard/
│   ├── run.py                  # Single-command server starter (Uvicorn on http://127.0.0.1:8000)
│   ├── backend/
│   │   ├── main.py             # FastAPI REST & SSE endpoints, PDF generator, SQLite audit log
│   │   └── pdf_generator.py    # ReportLab PDF SAR investigator report generator
│   └── frontend/
│       ├── package.json        # React, Vite, Tailwind, Framer Motion, GSAP, Three.js, Lucide
│       ├── vite.config.ts      # Vite configuration with proxy and code splitting
│       ├── tailwind.config.js  # Dark financial-intelligence noir theme
│       ├── src/
│       │   ├── App.tsx         # BrowserRouter, animated layout, global navbar
│       │   ├── store/          # Zustand store for case selection and live state
│       │   ├── pages/          # Home, Architecture, Detection, Investigate, CaseFile, Review, Eval, Roadmap
│       │   └── components/     # 3D Hero, Graph visualizer, Agent timeline, Risk gauge, Cards
│       └── dist/               # Built static production bundle served by FastAPI
└── tests/
    ├── test_leakage.py         # Temporal split validation (no future leakage)
    ├── test_agents.py          # Pydantic schema validation & deterministic fallback tests
    ├── test_rag.py             # Knowledge retrieval & citation integrity tests
    └── test_models.py          # Model inference and threshold scoring tests
```

---

## 3. Milestones and Execution Sequence

- [ ] **Milestone 1: Environment, Hardware Detection & Project Core Setup**
  - Verify Python 3.11, detect hardware (NVIDIA GTX 1650, RAM, CPU), setup `agents/config.py`.
  - Install dependencies, configure Ollama fallback to deterministic templates.
  - Setup base project structure and `.gitignore`.

- [ ] **Milestone 2: Dataset Ingestion, Pattern Parsing & Temporal Preprocessing**
  - Implement `data/download.py` using `kagglehub.dataset_download(..., path="HI-Small_Trans.csv")`.
  - Implement fallback synthetic generator matching IBM schema to guarantee reproducibility offline.
  - Parse `HI-Small_Patterns.txt` into `data/processed/laundering_cases.csv`.
  - Strict temporal 60/20/20 train/val/test split with unit test asserting zero future leakage.
  - Compute transaction and past-only account-level features (velocities, ratios, circular indicators).
  - Construct directed weighted NetworkX transaction graph and persist to `data/processed/graph.pkl`.

- [ ] **Milestone 3: Model Training (XGBoost + GNN) & Explainability**
  - Train baseline XGBoost (with scale_pos_weight for ~0.1% imbalance), Random Forest, and Logistic Regression.
  - Train Graph Neural Network edge classifier (GraphSAGE / message-passing architecture).
  - Save metrics (Precision, Recall, F1, ROC-AUC, PR-AUC, MCC) and validation-tuned threshold.
  - Compute SHAP global & local feature attributions, and GNN edge importance masks.
  - Generate clustered alert cases (`models/outputs/alerts.parquet`) containing known ground-truth typologies.

- [ ] **Milestone 4: RAG Engine & Multi-Agent Investigation Layer**
  - Author 20 AML knowledge base markdown documents in `rag/kb/` (FATF, typologies, PMLA, red flags).
  - Build deterministic vector retrieval indexing with citations and chunk IDs.
  - Implement deterministic tools in `agents/tools.py` (flow tracing, cycles, fan-in/fan-out, structuring).
  - Implement all 5 specialized agents with strict Pydantic schemas:
    1. Triage Agent (priority & routing)
    2. Transaction Agent (rapid movement, amounts, structuring)
    3. Network Agent (paths, cycles, fan-in/out, mules)
    4. AML Compliance Agent (typology mapping, rules.yaml, RAG citations)
    5. Case Summary Agent (SAR narrative, risk score, confidence computation)
  - Orchestrate pipeline matching PPT architecture with confidence routing (Human Queue vs Auto Decision).
  - Precompute and cache 15+ diverse cases in `agents/outputs/cases/*.json` for instant UI presentation.

- [ ] **Milestone 5: Comprehensive Evaluation & Quality Assurance**
  - Build `evaluation/evaluate.py`:
    - Detection model ablation (XGBoost vs GNN vs Ensemble).
    - Typology classification accuracy against ground-truth labels.
    - Case-level recovery recall (% of laundering attempts detected).
    - Agent reliability and fallback rates.
    - Human routing metrics.
  - Run test suite with `pytest tests/` (leakage, RAG, agents, models).

- [ ] **Milestone 6: FastAPI Backend & ReportLab PDF Generation**
  - Implement FastAPI REST endpoints (`/api/overview`, `/api/metrics`, `/api/alerts`, `/api/case/{id}`, `/api/graph/{case_id}`, `/api/decision`, `/api/decisions`, `/api/evaluation`, `/api/architecture`).
  - Implement SSE endpoint `/api/investigate/{id}` for live agent streaming.
  - Implement professional ReportLab PDF SAR generator (`/api/report/{id}.pdf`).
  - Configure SPA fallback for client-side routing on browser refresh.

- [ ] **Milestone 7: Frontend Application (Dark Financial-Intelligence Noir)**
  - Scaffold Vite + React + Tailwind + Lucide + Framer Motion + GSAP + Three.js application.
  - Build all 8 cinematic pages:
    1. `/` Home (3D hero, stats, interactive problem showcase, team)
    2. `/architecture` (Interactive animated architecture flow & drawers)
    3. `/detection` (Interactive threshold slider, PR/ROC curves, SHAP, ablations)
    4. `/investigate` & `/investigate/:caseId` (Alert queue + full split investigation console with force graph)
    5. `/case/:caseId` (Dossier, risk gauge, RAG citations, evidence mapping, PDF download)
    6. `/review` (Human review workflow with live audit trail)
    7. `/evaluation` (Scientific honesty, metrics, confusion matrix, limitations)
    8. `/roadmap` (Interactive project timeline 2026-2027, SDG 16.4, guide credits)
  - Build frontend static production assets into `dashboard/frontend/dist/`.

- [ ] **Milestone 8: End-to-End Verification & Presentation Package**
  - Test `python run_pipeline.py` and `python dashboard/run.py`.
  - Validate all routes, browser refresh, PDF download, and live investigation streaming.
  - Produce comprehensive `README.md` and `DEMO_SCRIPT.md`.

---

## 4. Key Risks and Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **Ollama unavailable or offline** | Automatic zero-crash fallback to deterministic template narration with an explicit "LLM Offline" status indicator in the UI. |
| **8 GB IBM Dataset download latency or Kaggle token missing** | Target single small files (`HI-Small_Trans.csv`, `HI-Small_Patterns.txt`) via `kagglehub`; provide immediate synthetic fallback generator mirroring exact columns if offline. |
| **PyTorch Geometric installation complexity on Windows** | Implement an optimized PyTorch custom GraphSAGE/MessagePassing edge-classifier head to guarantee zero binary wheel conflicts while maintaining real graph neural computation. |
| **Class imbalance (~0.1% illicit transactions)** | Apply balanced positive weighting (`scale_pos_weight`), focus on Precision-Recall AUC (PR-AUC), F1, and Matthews Correlation Coefficient (MCC); reject standard accuracy as headline metric. |
| **Data leakage in temporal graphs** | Strict chronological train/val/test splitting; all behavioral aggregation features (velocities, degree, historical z-scores) compute past data only. |

