
# Agentic AML
### Multi-Agent Intelligence for Anti-Money Laundering Investigation

Agentic AML is an AI-powered, multi-agent investigation framework designed to detect, reconstruct, analyze, and explain suspicious financial transactions. It combines machine learning, graph neural networks, temporal transaction analysis, retrieval-augmented generation (RAG), and specialized AI agents to support evidence-linked financial crime investigations.

The system goes beyond conventional transaction alerting by reconstructing fund-flow relationships across interconnected accounts, identifying suspicious transaction patterns, and generating explainable investigation summaries with supporting evidence.

---

## Project Overview

Traditional AML systems can identify suspicious transactions but may not provide a comprehensive understanding of how funds move across interconnected accounts over time.

Agentic AML addresses this challenge through a hierarchical four-layer architecture that integrates:

- Chronological transaction processing and historical feature engineering
- Machine learning and graph-based suspicious transaction detection
- Temporal fund-flow reconstruction
- Specialized multi-agent forensic investigation
- Evidence-linked compliance analysis
- Explainable investigation reports
- Human-in-the-loop decision support

The framework is designed to assist financial investigators, not replace human judgment or autonomous regulatory decision-making.

---

## Key Features

### Temporal Fund-Flow Reconstruction
Reconstructs chronological transaction relationships across interconnected accounts to understand how suspicious funds originate, move, and disperse.

### Multi-Agent Investigation
Uses specialized AI agents to analyze transactions, account networks, compliance indicators, and supporting evidence.

### Hybrid Fraud Detection
Combines XGBoost and GraphSAGE-based graph neural networks to identify suspicious transactions using behavioral and relational features.

### Explainable AI
Provides interpretable model predictions using SHAP, supporting transparency in suspicious transaction detection.

### Retrieval-Augmented Generation
Retrieves relevant AML compliance information from a curated knowledge base and connects findings to supporting source citations.

### Human-in-the-Loop Review
Routes investigation cases requiring additional judgment to a human investigator review queue.

### Interactive Investigation Dashboard
Provides transaction analytics, network visualization, investigation findings, case reports, and investigator decision tracking.

### Local and Offline Execution
Supports local LLM inference through Ollama, with deterministic fallback narration when the language model is unavailable.

---

## System Architecture

```text
       AML Transaction Dataset
                 │
                 ▼
     Data Processing & Feature Engineering
                 │
                 ▼
      Transaction Graph Construction
                 │
                 ▼
       XGBoost + GraphSAGE Detection
                 │
                 ▼
         Suspicious Transaction Alerts
                 │
                 ▼
            Triage Agent
            /          \
           ▼            ▼
 Transaction Agent   Network Agent
           \            /
            ▼          ▼
          RAG Knowledge Base
                 │
                 ▼
          Compliance Agent
                 │
                 ▼
          Case Summary Agent
                 │
                 ▼
       Confidence-Based Case Routing
            /               \
           ▼                 ▼
    Proposed Case       Human Review
      Disposition           Queue
                             │
                             ▼
                     Final Adjudication
```

---

## Core Investigation Agents

| Agent | Responsibility |
|---|---|
| Triage Agent | Prioritizes suspicious alerts and initiates investigation workflows |
| Transaction Forensics Agent | Examines transaction amounts, frequency, structuring, and temporal behavior |
| Network Forensics Agent | Reconstructs account relationships, fund-flow paths, cycles, and dispersions |
| Compliance Agent | Maps observed indicators to applicable AML rules and retrieved compliance references |
| Case Summary Agent | Consolidates findings into an evidence-linked investigation narrative |
| Confidence and Review Router | Routes proposed case dispositions or uncertain cases according to configured review policies |

---

## Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Python, JavaScript |
| Machine Learning | XGBoost, Scikit-learn |
| Graph Neural Networks | PyTorch, GraphSAGE |
| Graph Analytics | NetworkX |
| Explainable AI | SHAP |
| Agent Orchestration | LangGraph |
| Generative AI | Ollama, Llama |
| RAG and Retrieval | TF-IDF, Vector Search |
| Backend | FastAPI, Pydantic |
| Frontend | React.js, Vite, Tailwind CSS |
| Visualization | Framer Motion, GSAP, Three.js |
| Database | SQLite |
| Report Generation | ReportLab |
| Testing | Pytest |
| Version Control | Git, GitHub |

---

## Project Structure

```text
Agentic AML/
├── agents/
│   ├── config.py
│   ├── tools.py
│   ├── rules.yaml
│   ├── schemas.py
│   ├── llm_client.py
│   ├── triage_agent.py
│   ├── tx_agent.py
│   ├── network_agent.py
│   ├── compliance_agent.py
│   ├── summary_agent.py
│   └── orchestrator.py
│
├── data/
│   ├── download.py
│   ├── preprocess.py
│   ├── parse_patterns.py
│   ├── raw/
│   └── processed/
│
├── models/
│   ├── train_baseline.py
│   ├── train_gnn.py
│   ├── explain.py
│   ├── alert_generator.py
│   └── outputs/
│
├── rag/
│   ├── kb/
│   └── index.py
│
├── evaluation/
│   ├── evaluate.py
│   └── outputs/
│
├── dashboard/
│   ├── run.py
│   ├── backend/
│   └── frontend/
│
├── tests/
├── run_pipeline.py
├── requirements.txt
├── .gitignore
├── PLAN.md
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.11 or above
- Node.js and npm
- Git
- Ollama (optional)
- Windows or Linux

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/bhoomikahegde19/Agentic-AML-.git
cd Agentic-AML-
```

**2. Create a virtual environment**

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\activate
```

Linux/macOS:

```bash
source .venv/bin/activate
```

**3. Install dependencies**

```bash
pip install -r requirements.txt
```

### Optional: Configure Ollama

```bash
ollama pull llama3.2:3b
ollama pull nomic-embed-text
```

```bash
ollama serve
```

If Ollama is unavailable, the system uses deterministic fallback narration.

### Build the Frontend

```bash
cd dashboard/frontend
npm install
npm run build
cd ../..
```

---

## Running the Application

Start the FastAPI backend and integrated frontend:

```bash
python dashboard/run.py
```

| Service | URL |
|---|---|
| Web Dashboard | http://127.0.0.1:8000 |
| API Documentation | http://127.0.0.1:8000/docs |

### Execute the Complete Pipeline

```bash
python run_pipeline.py
```

### Additional Commands

```bash
# Skip model retraining
python run_pipeline.py --skip-train

# Run evaluation
python run_pipeline.py --eval

# Run test suite
python run_pipeline.py --test-only
```

---

## Dataset

The proof of concept uses the IBM AML HI-Small benchmark dataset containing approximately 12,000 transactions, as reported in the project documentation.

Transaction data is processed using chronological splitting and historical feature engineering to reduce future-data leakage during model training and evaluation.

Future development will explore larger transaction datasets and scalability across more extensive financial networks.

---

## Evaluation

The framework evaluates multiple dimensions of AML investigation:

- Suspicious transaction detection performance
- Precision, recall, and F1-score
- Precision-recall analysis
- Laundering typology identification
- Graph-based investigation quality
- Explainability of model predictions
- Reliability of agent-generated findings
- Confidence-based case routing

Evaluation outputs are stored in `evaluation/outputs/`.

---

## Research Focus

The primary research objective is to develop an **evidence-linked temporal AML investigation framework** that combines transaction-level detection, graph-based relationship analysis, and multi-agent intelligence to explain why interconnected accounts and transactions are considered suspicious.

The framework emphasizes:

- Temporal fund-flow reconstruction
- Suspicious account relationship analysis
- Evidence-linked investigation summaries
- Explainable and traceable AI decisions
- Human-supervised financial crime investigation

---

## Limitations and Future Scope

- The current proof of concept operates on a relatively small benchmark dataset.
- Graph processing and model inference are designed for local execution.
- Compliance knowledge sources require professional validation before real-world deployment.
- Confidence thresholds require empirical calibration.
- The system is a research prototype and is not intended to independently make regulatory filing decisions.

Future enhancements include larger-scale transaction graph analysis, distributed graph infrastructure, expanded compliance knowledge bases, improved agent evaluation, and enterprise-level integration.

---

## Responsible AI Disclaimer

Agentic AML is an academic research prototype intended for experimentation and decision support. Its findings should be independently verified by qualified investigators. The system does not constitute legal, financial, or regulatory advice.
