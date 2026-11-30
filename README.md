# ⚡ ZEROLAG

**A bi-modal, fault-tolerant engine for revenue capture.**

![Placement](https://img.shields.io/badge/AutoPilot%20Asia%202026-2nd%20Place-silver)
![Track](https://img.shields.io/badge/Track-Sales%20Intelligence-blue)
![Backend](https://img.shields.io/badge/Backend-FastAPI-009688)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2015-black)
![Database](https://img.shields.io/badge/Database-PostgreSQL%2015-336791)
![Orchestration](https://img.shields.io/badge/Orchestration-Supervity%20Auto-6b5ce7)

### 🏆 2nd Place — AutoPilot Asia Hackathon 2026 · Round 2 · Track 04: Sales Intelligence

| Role | Name | Affiliation |
|---|---|---|
| 👨‍💻 Lead Engineer | Wong En Sheng | University of Malaya |
| 👨‍💻 Co-Engineer | Howard Woon Hao Zhe | University of Malaya |

Pitched live to judges from **Daikin** and **AMD** as **Team Learners**.

---

## 🎯 The problem: the Inbound Paradox

Enterprise sales teams want to scale AI-driven outreach, but every inbound lead pipeline sits on a tension between two failure modes, and most tools only solve for one of them.

| ⚠️ Failure mode | What goes wrong |
|---|---|
| 🔇 **Signal noise / compute waste** | 45% of inbound traffic is duplicate data or unqualified noise — AI agents that blindly process it drain API budgets on leads that were never going anywhere. |
| ⚖️ **Legal exposure** | Automated outreach with no native PDPA 2024 / GDPR checks creates enterprise liability that can run into the millions the moment a single mishandled lead gets flagged. |
| 🧑‍💼 **Resource exhaustion** | SDRs end up doing manual filtering instead of closing revenue — the exact bottleneck that AI outreach was supposed to remove. |

Scale the automation and you risk the liability. Add legal gates everywhere and you lose the speed.

> **ZEROLAG's objective:** deploy a governed AI workforce that resolves buying groups and halts compliance violations in exactly **0.00 seconds** of human time, at **100% compliance**, with zero pipeline pollution.

## 🏗️ The architecture: bi-modal, not single-layer

ZEROLAG splits the problem into two cooperating layers instead of one monolithic agent.

```mermaid
flowchart LR
    subgraph L1["☁️ Layer 1 — Execution Node (Supervity Auto)"]
        direction LR
        A["01 Identity<br/>Resolution"] --> B["02 Dedupe<br/>Engine"]
        B --> C["03 Compliance<br/>Firewall"]
        C --> D["04 Signal<br/>Scoring"]
        D --> E["05 Payload<br/>Generation"]
        B -.HALT.-> X[("🚫 Dropped /<br/>Quarantined")]
        C -.HALT.-> X
    end
    subgraph L2["🖥️ Layer 2 — Governance Node (this repo)"]
        direction LR
        F["🎚️ Dynamic<br/>Thresholding"]
        G["🗂️ Exception<br/>Workbench"]
        H["📡 Telemetry<br/>& State"]
    end
    F -. live threshold .-> D
    X --> G
    E --> H
```

### ☁️ Layer 1 — The Execution Node (Supervity Auto, cloud)

A Master Orchestrator triggers five specialized operators in sequence, each doing one job and one job only:

| # | Operator | What it does |
|:---:|---|---|
| 01 | 🔍 Identity Resolution | Domain extraction and HubSpot account mapping |
| 02 | 🧹 Dedupe Engine | Exact and fuzzy matching against a suppression list |
| 03 | 🛡️ Compliance Firewall | PDPA 2024 and GDPR legal validation |
| 04 | 📊 Signal Scoring | Firmographic ICP (Ideal Customer Profile) weighting |
| 05 | ✉️ Payload Generation | VIP fast-track email drafting |

> **🔑 The core differentiator — deterministic halt states.** Operators 02 and 03 are built as strict logic gates, not model judgment calls. If a lead hits the deduplication blocklist or fails the PDPA regional check, the pipeline executes a **hard halt** and the packet is intentionally dropped before it ever reaches Operators 04 and 05.
>
> **Result:** zero wasted LLM compute, zero legal liability — the expensive steps only ever run on leads that have already cleared compliance.

### 🖥️ Layer 2 — The Governance Node (this repository)

| Capability | What it does |
|---|---|
| 🎚️ **Dynamic thresholding** | Business rules aren't hardcoded. A manager drags a slider on the Next.js frontend to set the ICP qualification threshold, instantly re-routing how the cloud Orchestrator classifies lead priority — no redeploy, no code change. |
| 🗂️ **Exception Workbench** | A human-in-the-loop queue. Any lead that trips a hard halt is routed here instead of silently dropped, for a human to review and resolve. |
| 📡 **Telemetry & state** | A FastAPI engine pushing live operational insights and SDR capacity metrics back to the dashboard in real time. |

## 🚦 The two lead paths

Every lead resolves down one of exactly two paths, decided by a single field: `opt_in_status`.

```mermaid
flowchart TD
    Lead["📥 Incoming lead"] --> Gate{"opt_in_status?"}
    Gate -->|"true ✅"| Green["🟢 Path 1 — Green Light"]
    Gate -->|"false ❌"| Red["🔴 Path 2 — Red Light"]

    Green --> T1["🎚️ Check live ICP threshold"]
    T1 --> T2{"Policy match"}
    T2 -->|"High value + high score"| P1["🏢 Enterprise AE<br/>Lead Routing"]
    T2 -->|"Standard value + good score"| P2["🔁 Mid-Market<br/>Velocity Routing"]
    T2 -->|"Competitor domain"| P3["🚫 Competitor Domain<br/>Blocking"]
    P1 --> WB["💾 Hard SQL INSERT<br/>→ buying_group table"]
    P2 --> WB

    Red --> Q["🗂️ Quarantine →<br/>workbench_exceptions table"]
    Q --> Human["🧑‍💼 Human reviews on<br/>Exception Workbench"]
    Human --> Resolve["✅ Override & Approve<br/>(UI or POST /api/exceptions/{id}/resolve)"]
```

### 🟢 Path 1 — the green light (legal and compliant)

| Step | What happens |
|:---:|---|
| 1 | Clears the PDPA 2024 / GDPR compliance firewall |
| 2 | Orchestrator checks the **live** ICP threshold set on the Command Center slider |
| 3 | Lead's ICP score + ACV routed to one of three real, named policies: **Enterprise AE Lead Routing**, **Mid-Market Velocity Routing**, or blocked by **Competitor Domain Blocking** |
| 4 | Hard SQL `INSERT` into the PostgreSQL `buying_group` table — Dashboard counters tick up from this same write |

### 🔴 Path 2 — the red light (non-compliant)

| Step | What happens |
|:---:|---|
| 1 | Hits a hard logic halt at the Compliance Firewall — never reaches scoring, routing, or draft generation |
| 2 | Lead is written directly to the `workbench_exceptions` table |
| 3 | Sits frozen in quarantine on the Exception Workbench until a human data steward clicks **Override & Approve** |
| 4 | Fallback if the frontend is down: `POST /api/exceptions/{id}/resolve` directly in Swagger — same review step, no UI required |

## 🔬 Walking one request end-to-end

| # | Stage | Detail |
|:---:|---|---|
| 1 | 🚀 **Launch** | Raw JSON lead payload submitted to `POST /api/process-lead` via Swagger UI (`localhost:8002/api/docs`) |
| 2 | 🧐 **The bouncer** | A Pydantic `LeadPayload` model validates shape first — `icp_fit_score` must be an int, `opt_in_status` a bool. Bad data is rejected with a `422` before it ever reaches orchestration logic |
| 3 | 🧠 **The brain** | Backend reads `threshold_score` from an in-memory `icp_state` dict, kept in sync with the Next.js slider via `POST /api/icp-config` |
| 4 | 🚦 **Triage** | Consent gate → ICP tiering (Path 1) or quarantine (Path 2), as above |
| 5 | ✍️ **Draft generation** *(Path 1 only)* | Industry, decision-maker role, company size, and engagement signals injected via Python f-strings into a tier-matched email template |
| 6 | 📦 **Delivery** | Tier, routing decision, and draft packaged into a `200 OK`, rendered straight back by Swagger UI |

That full round trip — validation, consent check, tiering, draft generation — runs in **milliseconds**.

## 🔌 Key API routes

| Route | Purpose |
|---|---|
| `POST /api/process-lead` | Submit a raw lead payload for validation, compliance checking, and tiered routing |
| `POST /api/icp-config` | Update the live ICP qualification threshold from the Command Center slider |
| `GET /api/exceptions` | List leads currently quarantined in the Exception Workbench |
| `POST /api/exceptions/{id}/resolve` | Manually override and approve a quarantined lead — the backend fallback if the frontend UI is down |
| `GET /api/metrics` | Live dashboard metrics: leads captured, pipeline created, compliance halts, speed-to-lead |

## 🖥️ What's in the Command Center

| Page | What you see |
|---|---|
| 📊 **Dashboard** | Live counts of buying groups resolved, pending exceptions, compliance halts triggered, and speed-to-lead, plus a weekly AI activity chart |
| 🔎 **AI Insights** | Anomaly and recommendation feed — SLA breaches, leads worth an automatic policy, spikes in competitor-domain traffic |
| 📜 **AI Policies** | Structured rule builders and natural-language instructions, including the PDPA & GDPR Consent Gate and Global Deduplication Check |
| 🗂️ **Exception Workbench** | Where halted or flagged leads land for human review |
| 💬 **AI Manager** | A chat interface for querying and adjusting the system conversationally |

## 🧰 Tech stack

| Layer | Technology | Purpose |
|---|---|---|
| ⚙️ Backend | Python 3.11 + FastAPI | API server, policy evaluation, Pydantic validation |
| 🖼️ Frontend | Next.js 15 + React 19 | Command center UI, live threshold controls |
| 🗄️ Database | PostgreSQL 15 | Persistent storage, buying-group audit ledger |
| 🔗 ORM | SQLAlchemy 2 + Alembic | Data modeling, migrations |
| 🔐 Auth | NextAuth.js + JWT | Authentication |
| 🎨 UI | Tailwind CSS + Framer Motion | Styling, glassmorphic interface |
| 📦 Containers | Docker + Docker Compose | One-command local environment |
| 🤖 Orchestration | Supervity Auto | Cloud-side execution node (5-operator pipeline) |

## 🚀 Running it locally

```bash
git clone https://github.com/wongensheng/AutoPilot-Template-TEAM-LEARNERS.git
cd AutoPilot-Template-TEAM-LEARNERS
cp .env.example .env
make up
```

| Service | URL |
|---|---|
| 🖥️ Command Center dashboard | http://localhost:3001 |
| 📄 API docs (Swagger) | http://localhost:8001/api/docs |
| 🗄️ PostgreSQL | localhost:5432 |

`AUTH_BYPASS=true` by default, so it starts straight into a dev session with no external auth setup needed. Run `make down` to stop, or `make help` for the full command list.

**Running the backend directly (no Docker), e.g. for live demos:**

```bash
python -m uvicorn app.main:app --reload --port 8002 --env-file .env
```

> 💡 If this fails with `ModuleNotFoundError: No module named 'dotenv'`, run `pip install python-dotenv`.

In this mode the backend Swagger UI is served at `localhost:8002/api/docs` and the frontend separately at `localhost:3000` — the ports referenced throughout the walkthrough above.

## 📁 Project structure

```
AutoPilot-Template-TEAM-LEARNERS/
├── app/            # FastAPI backend — routing, auth, policy engine, LeadPayload validation
├── frontend/        # Next.js command center UI
├── alembic/          # Database migrations
├── scripts/          # Seed data and utilities
├── docs/              # Architecture docs and pitch deck
│   └── ZEROLAG_Pitch_Deck.pdf
├── docker-compose.yml
└── Dockerfile
```

## 📑 Pitch deck

The full architecture deck presented to the judging panel is in [`docs/ZEROLAG_Pitch_Deck.pdf`](docs/ZEROLAG_Pitch_Deck.pdf) — the pipeline topology diagrams and halt-state logic above are drawn directly from it.

## 🙏 Acknowledgements

Built during a 48-hour offline build at the AutoPilot Asia Hackathon 2026. Thanks to **Supervity** for the orchestration platform this was built on, the judging panel from Daikin and AMD for a rigorous technical Q&A, and **Macks Ong** for dropping by mid-build and helping sharpen the final architecture.
