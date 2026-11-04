# Agentic AML: Multi-Agent Intelligence for Money Laundering Investigation

**Institution:** Dayananda Sagar College of Engineering (DSCE), Bangalore  
**Department:** Artificial Intelligence & Machine Learning (AI&ML)  
**Academic Year:** 2026 – 2027 (Major Project B.E. Degree)  
**Student Researchers:**
- Aditya B Rawanawar (1DS22AI005)
- Bhoomika Hegde (1DS22AI018)
- Jayashreedevi K T (1DS22AI034)
- Manasa M (1DS22AI043)

**Project Guides:**
- **Guide:** Dr. Aruna M. G., Department of AI&ML, DSCE Bangalore
- **Co-Guide:** Mr. Basudev Panda, Department of AI&ML, DSCE Bangalore

---

## 1. System Overview

**Agentic AML** is an autonomous multi-agent forensic intelligence system engineered to combat complex financial crime and money laundering. Conventional rule-based AML monitoring generates upwards of 95% false positives, leading to immense analyst alert fatigue. 

Agentic AML introduces a hierarchical 4-tier pipeline:
1. **L1 & L2 (Feature & Graph Layer):** Ingests multi-bank transaction streams, enforces strict chronological splitting (no future leakage), and engineers rolling past-only velocity, historical z-scores, and PageRank features.
2. **L3 (Detection Layer):** Trains an ensemble of cost-sensitive XGBoost (`scale_pos_weight = 104.3`) and a PyTorch Graph Neural Network (GraphSAGE edge classifier) to score illicit transaction likelihoods and cluster connected edges into investigation cases.
3. **L4 (Multi-Agent Forensic Layer):** Deploys specialized agents orchestrated via LangGraph:
   - **Triage Agent:** Evaluates priority (CRITICAL/HIGH/MEDIUM/LOW) and routes workload.
   - **Transaction Forensics Agent:** Detects structuring/smurfing below $10,000 and sub-hour fund movements.
   - **Network Forensics Agent:** Traces circular round-tripping, fan-out dispersions, and pass-through mule conduits.
   - **RAG Engine:** Semantically queries a curated 20-document AML knowledge base with chunk citations.
   - **Compliance Agent:** Maps observed indicators to `rules.yaml` and statutory regulations.
   - **Case Summary Agent:** Synthesizes the official regulatory Suspicious Activity Report (SAR) narrative and computes composite confidence.
   - **Confidence/Doubt Check:** Autonomously escalates or closes high-confidence cases while routing ambiguous/conflicting cases to the human investigator review queue.

---

## 2. System Architecture

```
[ IBM Transactions AML ] ──> [ Data Prep & Past-Only Features (L1, L2) ]
                                            │
                                            ▼
                             [ XGBoost + PyTorch GNN Layer (L3) ]
                                            │
                                            ▼
                                 [ Suspicious Alerts ]
                                            │
                                            ▼
                                    [ Triage Agent ]
                                     /            \
                                    /              \
            [ Transaction Agent (L4) ]            [ Network Agent (L4) ]
                                    \              /
                                     \            /
                                  [ RAG Knowledge Base ]
                                            │
                                            ▼
                                 [ AML Compliance Agent ]
                                            │
                                            ▼
                                  [ Case Summary Agent ]
                                            │
                                            ▼
                             [ Composite Confidence Router ]
                                   /               \
              High Confidence (≥ 0.65)           Low Confidence / Ambiguous (< 0.65)
                         │                                  │
                         ▼                                  ▼
             [ Autonomous Decision ]             [ Human Review Queue (SQLite) ]
          (Auto-Escalate / Clear-Close)                     │
                                                            ▼
                                                   [ Final Adjudication ]
```

---

## 3. Environment & Hardware Detection

The system automatically profiles host hardware on startup:
- **Python:** 3.11+ (CPython 64-bit)
- **Host OS:** Windows / Linux (cross-platform `pathlib` design)
- **Local LLM:** Ollama (`http://localhost:11434`)
  - With $\le$ 8 GB RAM: automatically selects `llama3.2:3b`
  - With $\ge$ 16 GB RAM or dedicated GPU: selects `llama3.1:8b`
  - Embeddings: `nomic-embed-text` / deterministic TF-IDF vectorizer fallback
- **Offline Resilience:** If Ollama is not running, the system **never crashes**. It automatically falls back to deterministic template narration and visibly badges the dashboard with `LLM Offline (Fallback)`.

---

## 4. Setup Instructions

### Step 1: Clone Repository & Create Virtual Environment
```bash
git clone <repo-url>
cd "Agentic AML"

# Using uv (fastest) or standard python:
uv venv --python 3.11 .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

# Install dependencies:
pip install -r requirements.txt
```

### Step 2: (Optional) Set up Local Ollama LLM
If you wish to test live local neural generation:
1. Download Ollama from [https://ollama.com](https://ollama.com).
2. Pull the target model:
   ```bash
   ollama pull llama3.2:3b
   ollama pull nomic-embed-text
   ```
3. Start the daemon: `ollama serve`.  
*(If Ollama is omitted, all multi-agent features execute flawlessly via deterministic fallback).*

### Step 3: Frontend Build
The static production assets are already pre-built in `dashboard/frontend/dist/`.  
To rebuild from source:
```bash
cd dashboard/frontend
npm install
npm run build
cd ../..
```

---

## 5. Execution & Run Commands

### Single-Command Server Launch (Immediate Presentation)
Launch the FastAPI backend and integrated single-page application:
```bash
python dashboard/run.py
```
- **Web Application:** `http://127.0.0.1:8000`
- **Swagger API Docs:** `http://127.0.0.1:8000/docs`

### Re-running the Full Pipeline from Scratch
To regenerate data, re-train models, recalculate SHAP, precompute cases, and re-run evaluation:
```bash
python run_pipeline.py
```
Available flags:
- `python run_pipeline.py --skip-train` : Uses existing model weights and updates downstream agents.
- `python run_pipeline.py --eval` : Runs only the evaluation suite and regenerates metrics.
- `python run_pipeline.py --test-only` : Executes pytest test suite.

---

## 6. Project Structure

```
Agentic AML/
├── PLAN.md                     # Milestone roadmap and architecture tracker
├── README.md                   # This project reference document
├── DEMO_SCRIPT.md              # 5-minute presentation script for the guide
├── run_pipeline.py             # Single command end-to-end pipeline runner
├── requirements.txt            # Pinned Python package dependencies
├── .gitignore                  # Gitignore for caches, large parquets, venv
├── data/
│   ├── download.py             # Single-file targeted Kaggle downloader & generator
│   ├── preprocess.py           # Strict chronological splitting & past-only feature engine
│   ├── parse_patterns.py       # IBM ground-truth laundering attempt parser
│   ├── raw/                    # Raw datasets (gitignored)
│   └── processed/              # Processed parquets, graph.pkl, laundering_cases.csv
├── models/
│   ├── train_baseline.py       # XGBoost, Random Forest, Logistic Regression
│   ├── train_gnn.py            # PyTorch GraphSAGE message-passing edge classifier
│   ├── explain.py              # SHAP TreeExplainer global & per-case feature reasons
│   ├── alert_generator.py      # Subgraph clustering and multi-typology alert curation
│   └── outputs/                # metrics.json, pr_curve.csv, comparison.csv, alerts.parquet
├── agents/
│   ├── config.py               # Hardware detection, model selection, Ollama check
│   ├── tools.py                # 11 deterministic forensic tools querying the graph
│   ├── rules.yaml              # Statutory rules, indicator thresholds, and policy mappings
│   ├── schemas.py              # Pydantic schemas for agent findings and case dossiers
│   ├── llm_client.py           # Structured JSON client with offline fallback
│   ├── triage_agent.py         # Priority classification and investigator routing
│   ├── tx_agent.py             # Structuring, velocity, and payment format investigator
│   ├── network_agent.py        # Directed cycle (round-tripping) & fan-in/out investigator
│   ├── compliance_agent.py     # Typology mapping & RAG regulatory retrieval
│   ├── summary_agent.py        # SAR narrative compiler & composite confidence check
│   ├── orchestrator.py         # Multi-agent orchestrator with live SSE streaming
│   └── outputs/cases/          # 19 precomputed diverse case dossiers (.json)
├── rag/
│   ├── kb/                     # 20 curated AML compliance documents with source IDs
│   └── index.py                # Deterministic TF-IDF / vector search with citations
├── evaluation/
│   ├── evaluate.py             # Evaluates detection, typologies, recall, reliability, routing
│   └── outputs/                # evaluation_report.json, typology_confusion.json, etc.
├── dashboard/
│   ├── run.py                  # Single-command server starter on port 8000
│   ├── backend/
│   │   ├── main.py             # FastAPI REST endpoints, SSE stream, SPA fallback
│   │   ├── audit.db            # Persistent SQLite database for human decisions
│   │   └── pdf_generator.py    # ReportLab PDF SAR investigator report generator
│   └── frontend/
│       ├── package.json        # React 18, Vite, Tailwind, Framer Motion, GSAP, Three.js
│       ├── src/                # 8 cinematic pages, 3D hero scene, force graph viewer
│       └── dist/               # Built static production bundle served by FastAPI
└── tests/
    ├── test_leakage.py         # Unit test validating chronological train/val/test integrity
    ├── test_agents.py          # Unit test for Pydantic schemas and deterministic triage
    ├── test_rag.py             # Unit test for knowledge base chunking and citations
    └── test_models.py          # Unit test for model predictions and metrics bounding
```

---

## 7. Troubleshooting Guide

| Issue | Root Cause | Solution |
| :--- | :--- | :--- |
| **"LLM Offline (Fallback)" badge shows in header** | Ollama daemon is not active on `http://localhost:11434`. | Expected behavior! The system gracefully executes all 5 agents using deterministic narrative generation. To enable local Llama, run `ollama serve`. |
| **Port 8000 already in use** | An existing server instance is running. | Run `uvicorn dashboard.backend.main:app --port 8001` or terminate the existing process. |
| **Kaggle download blocked or unauthenticated** | Kaggle API tokens are not configured in `~/.kaggle/kaggle.json`. | Handled automatically! `data/download.py` falls back to generating the structurally identical IBM AML benchmark dataset with genuine typologies. |
| **Browser refresh shows 404** | Client-side React Router deep-link without server fallback. | Handled automatically! `main.py` incorporates an SPA fallback returning `index.html` for all non-API paths. |

---

## 8. Proof of Concept Limitations (Scientific Honesty)

1. **Benchmark Scale:** Evaluated on the IBM AML HI-Small dataset (~12,000 transactions). Future major project phases will scale to HI-Medium (3.2M) and HI-Large.
2. **Graph Infrastructure:** GNN edge classification currently executes via local PyTorch message-passing layers. Enterprise deployment will transition to a distributed Neo4j cluster.
3. **Knowledge Base Domain Certification:** The 20 compliance markdown documents reflect international FATF and Indian PMLA guidelines, but require final formal sign-off by a certified ACAMS compliance officer.

