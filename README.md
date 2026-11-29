<<<<<<< HEAD
# ResearchX: Autonomous AI Research Assistant
### Agentware Hackathon — Track 3: Research & Study

> **ResearchX** is a stateful, autonomous AI research assistant designed to accelerate scientific investigation. Rather than functioning as a conversational chatbot, ResearchX operates as a real goal-driven autonomous agent: it discovers peer-reviewed academic literature via **arXiv** and **Semantic Scholar**, ingests raw PDFs using **PyMuPDF**, sanitizes untrusted text against prompt injections, extracts verifiable empirical claims, synthesizes multi-paper comparative matrices, discovers evidence-backed research gaps, formulates novel scientific hypotheses, and designs rigorous experimental protocols.

---

## 🌟 Key Highlights & Hackathon Requirements Alignment

| Hackathon Requirement | How ResearchX Implements & Proves It |
| :--- | :--- |
| **Real Autonomous Agent (Not a Chatbot)** | Operates via a multi-node state machine with goal decomposition, tool calling (arXiv/PyMuPDF), cross-paper synthesis, recursive gap discovery, and experiment design. |
| **Grounded Provenance (Zero Hallucination)** | Every empirical claim is strictly tied to a citation tuple `(paper_title, authors, year, arxiv_id, section, quote)`. |
| **Epistemic Demarcation** | Clearly separates `[VERIFIED EVIDENCE]` (direct citations) from `[AI HYPOTHESIS]` (speculative proposals). |
| **Untrusted Data Defense** | Treats raw PDFs and web abstracts as untrusted data payloads; strips prompt injections (`Ignore previous instructions`, `SYSTEM:`, etc.); zero arbitrary code execution. |
| **Human-in-the-Loop (HITL)** | Built-in approval checkpoint dialog allowing researchers/judges to review discovered papers before deep PDF downloading. |
| **Safety Controls & Kill Switch** | Sub-second emergency kill switch (`/api/research/abort`) that immediately halts in-flight background execution. |
| **Persistent Memory** | Relational SQLite storage prevents duplicate downloads, caches extracted sections, and maintains an immutable execution audit log. |

---

## 🏗️ System Architecture & Data Flow

```mermaid
flowchart TD
    User([Judge / Researcher]) -->|Research Query + Controls| UI[React 19 + Vite Dashboard]
    UI -->|REST + Real-time SSE| API[FastAPI Gateway]
    
    subgraph Agent_Core [Autonomous Research Engine]
        API --> AgentLoop[State Machine Orchestrator]
        AgentLoop -->|1. Formulate Queries| Discovery[arXiv & Semantic Scholar API]
        Discovery -->|2. Candidate Papers| HITL{Human Approval Gate}
        HITL -->|Approved| Ingestion[Untrusted PDF Ingestion\nPyMuPDF + Sanitizer]
        Ingestion -->|3. Extract Claims| Grounding[Claim Extraction & Attribution]
        Grounding -->|4. Compare| CompMatrix[Multi-Paper Matrix Synthesis]
        CompMatrix -->|5. Identify| GapDiscovery[Evidence-Backed Gap Engine]
        GapDiscovery -->|6. Formulate| HypoEngine[Hypothesis & Experiment Designer]
        HypoEngine -->|7. Audit| Verifier[Citation Provenance Verifier]
    end

    subgraph Memory_Layer [Persistence & Audit]
        AgentLoop <--> SQLite[(SQLite Research Memory\nPapers, Claims, Gaps, Hypotheses, Logs)]
        KillSwitch[Emergency Kill Switch] -.->|Abort Signal| AgentLoop
    end
```

---

## 🚀 Quick Start Guide (For Judges)

### Prerequisites
- **Python**: 3.10+
- **Node.js**: v18+ (tested on Node 24)

### Option A: One-Click Launch (Windows)
Double-click `start_all.bat` or run:
```powershell
.\start_all.bat
```
This automatically launches the FastAPI backend on `http://localhost:8000` and the React frontend on `http://localhost:5173`.

### Option B: Manual Startup

**1. Start the Backend:**
```powershell
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

**2. Start the Frontend:**
```powershell
cd frontend
npm run dev
```

Open your browser to: **`http://localhost:5173`**

---

## 🧪 Independent Evaluation Walkthrough for Judges

Judges can independently test and verify the autonomous research system via two modes:

### Scenario 1: Explore Pre-Indexed Research Dossiers (Instant 0-Wait Demo)
1. Open the UI at `http://localhost:5173`.
2. Notice the **Past Research Cycles** dropdown in the top-right.
3. Switch between pre-computed deep research runs:
   - *"Direct Preference Optimization vs RLHF in Reasoning Models"*
   - *"Mitigating Hallucinations in Multi-Hop Retrieval-Augmented Generation"*
4. Click through the tabs:
   - **Papers**: Inspect ingested academic literature with verified claim badges.
   - **Comparative Matrix**: Review cross-paper breakdown of methodologies, datasets, findings, and limitations.
   - **Evidence Gaps**: Review identified research gaps backed by direct textual citations.
   - **Hypotheses & Experiments**: Inspect testable hypotheses with formal protocols (datasets, baselines, metrics).
   - **Export**: Click `Export Markdown (.md)` or `Export JSON (.json)` to download the dossier.

### Scenario 2: Run a Live Autonomous Cycle with Real arXiv Search
1. Enter any research query (or click one of the preset pills, e.g., *"Efficient Low-Rank Adaptation (LoRA) for Long-Context LLMs"*).
2. Ensure **Human-in-the-Loop Checkpoint** is checked.
3. Click **Launch Autonomous Research Cycle**.
4. Watch the **Execution Console** stream thoughts and actions in real time via Server-Sent Events (SSE).
5. When the agent reaches the **Human Review** step, the approval modal will appear showing candidate papers discovered from arXiv. Select the papers and click **Approve & Continue Ingestion**.
6. Watch the agent download PDFs, extract sections via PyMuPDF, synthesize the comparative matrix, uncover research gaps, and formulate experiment designs.

### Scenario 3: Test the Emergency Kill Switch
1. Launch any research cycle.
2. In the top-right header, click the red **KILL SWITCH** button.
3. Notice that the agent immediately stops execution within <500ms, logs the emergency abort event, and updates the state to `ABORTED`.

---

## 📂 Project Structure

```
ResearchX/
├── backend/                         # FastAPI Python Application
│   ├── app/
│   │   ├── main.py                  # FastAPI app & CORS setup
│   │   ├── config.py                # Pydantic settings & directories
│   │   ├── db/                      # SQLAlchemy models & CRUD operations
│   │   ├── services/                # arXiv client, S2 client, PyMuPDF, LLM service
│   │   ├── agent/                   # Autonomous state machine, runner, logger
│   │   └── api/                     # REST & SSE endpoints
│   ├── tests/                       # Unit & integration test suites
│   ├── scripts/                     # Pre-cached demo seeding scripts
│   └── requirements.txt             # Python dependencies
│
├── frontend/                        # React + Vite + TypeScript Application
│   ├── src/
│   │   ├── components/              # Header, Console, Catalog, Matrix, Gaps, Hypotheses
│   │   ├── api/                     # REST API & SSE event stream client
│   │   ├── types/                   # TypeScript interfaces
│   │   └── App.tsx                  # Master responsive dashboard
│   ├── package.json
│   └── index.html
│
├── start_all.bat                    # 1-Click launcher for both backend & frontend
├── start_backend.bat                # Backend launcher
├── start_frontend.bat               # Frontend launcher
└── README.md                        # Documentation & judge guide
```

---

## 🛡️ Security, Privacy & Reliability

- **No Required Paid API Keys**: ResearchX features a built-in autonomous synthesis engine that functions deterministically from real academic literature even without API keys. (Optionally, add `GEMINI_API_KEY` or `OPENAI_API_KEY` in `.env` if desired).
- **Adversarial Text Sanitization**: All incoming PDF text passes through an automated sanitization filter stripping prompt injections and unauthorized instruction tags before processing.
- **Fail-Safe Checkpointing**: SQLite relational persistence ensures research state is never lost even if the browser reloads.
"# ResearchX" 
=======
# ResearchX
>>>>>>> 200db32ffeef8af1b7391dfd53782b0ea68f7f30
