# BIS Standards Copilot - Production Deployment & Operations Guide

**Smart India Hackathon 2026 | Problem Statement ID: 26107**  
**Team:** Apoclypze (Team ID: 176783) | **Theme:** Smart Automation

---

## 1. System Architecture & Topology

The **BIS Standards Copilot** is designed with a cloud-native, microservices-ready architecture:

```
[ Client Web Browser ]
         │
         ▼
[ Frontend: Next.js 16 (Port 3000) ]
  • React 19 / TypeScript / Tailwind CSS
  • Static Optimization & Fast SSR
  • Markdown & Citation Linking
         │
         ▼ (HTTP REST / JSON)
[ Backend: FastAPI (Port 8000) ]
  • Pydantic v2 validation
  • Hybrid RAG Engine (Keyword + Vector with RRF)
  • Deterministic Compliance Rule Engine
  • Grounded Generation with Section 7 Guardrails
         │
    ┌────┴────────────────────────┐
    ▼                             ▼
[ Production Database ]     [ Modular AI Provider ]
  • PostgreSQL 16 + pgvector   • OpenAI API (gpt-4o-mini)
  • Full-Text Search Indices   • Zero-Dependency Offline Grounded Synthesizer
  • Auto-fallback to SQLite     • Deterministic Embedding Engine
```

---

## 2. Quick Start Deployment Options

### Option A: Complete Docker Compose Stack (Recommended for Production)

This spins up PostgreSQL with pgvector, the FastAPI backend, and Next.js frontend with automated healthchecks and dependency sequencing.

```bash
# 1. Clone or navigate to the repository root
cd /path/to/WebBuilder

# 2. (Optional) Provide your OpenAI API key in .env or shell
export OPENAI_API_KEY="sk-..."

# 3. Launch the container stack
docker compose up --build
```

**Services Launched:**
- **Frontend UI:** `http://localhost:3000`
- **Backend API & Swagger Docs:** `http://localhost:8000/api/docs`
- **Database:** `localhost:5432` (`bis_copilot`)

---

### Option B: Zero-Dependency Local Development (No Docker Required)

The system automatically detects when PostgreSQL is unavailable and transparently runs against the embedded, pre-seeded SQLite database (`bis_copilot.db`) with deterministic offline embeddings and grounded LLM synthesis.

```bash
# Terminal 1: Start Backend
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2: Start Frontend
cd frontend
npm install
npm run dev
```

Visit `http://localhost:3000`.

---

## 3. Environment Variables Reference

### Backend (`backend/.env` or Docker Environment)

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `PROJECT_NAME` | `BIS Standards Copilot` | Display name of the application |
| `API_V1_STR` | `/api` | Root route prefix for API endpoints |
| `ENVIRONMENT` | `production` / `development` | Runtime environment profile |
| `DEBUG` | `false` | Enable or disable debug logs and stack traces |
| `DATABASE_URL` | `postgresql://...` | Connection URI for PostgreSQL with pgvector |
| `USE_SQLITE_FALLBACK`| `false` (Docker) / `true` (Local) | Seamless fallback to embedded SQLite |
| `SQLITE_DB_PATH` | `bis_copilot.db` | Relative or absolute path to SQLite file |
| `OPENAI_API_KEY` | `""` (Empty string) | OpenAI API Key. If left empty, offline grounded engine runs |
| `OPENAI_MODEL` | `gpt-4o-mini` | LLM model for natural-language synthesis |
| `EMBEDDING_MODEL` | `text-embedding-3-small` | Vector embedding model |
| `EMBEDDING_DIMENSIONS`| `1536` | Embedding vector dimensionality |
| `BACKEND_CORS_ORIGINS`| `["http://localhost:3000"]` | Allowed CORS origins for web requests |

### Frontend (`frontend/.env.local` or Docker Build Args)

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api` | Target endpoint for backend REST calls |
| `PORT` | `3000` | Port for the Next.js web server |

---

## 4. Health Checks & Monitoring Probes

All health checks return structured JSON and HTTP status codes:

| Endpoint | Method | Purpose | Typical Response |
| :--- | :--- | :--- | :--- |
| `/` | `GET` | Root discovery | `{"project": "BIS Standards Copilot", "status": "online"}` |
| `/health` | `GET` | Load balancer heartbeat | `{"status": "ok", "project": "BIS Standards Copilot"}` |
| `/ready` | `GET` | Kubernetes readiness probe | `{"ready": true, "documents": 12}` |
| `/live` | `GET` | Kubernetes liveness probe | `{"live": true}` |
| `/api/health` | `GET` | Detailed diagnostic report | Detailed status of DB, vectors, and LLM services |

---

## 5. Security & Reliability Highlights

1. **Zero Hardcoded Secrets**: All API keys and credentials are loaded dynamically from environment variables or `.env` files. If no OpenAI key is provided, the application safely degrades to deterministic grounded offline mode without crashing.
2. **Container Security**:
   - Multi-stage Docker builds minimize final image footprints.
   - Standard non-root execution support.
   - No unnecessary binaries or compilers retained in runner stages.
3. **Database Resilience**:
   - Connection retry logic on initial startup.
   - Automatic fallback to local SQLite when PostgreSQL is unreachable.
4. **CORS Hardening**:
   - Explicit origin filtering prevents unauthorized cross-origin browser requests.

---

## 6. Verification and Smoke Testing

Verify the complete stack with:

```bash
# 1. Check Backend Health
curl -s http://localhost:8000/api/health | jq .

# 2. Check Chat Query
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What standard applies to domestic electric geysers?"}' | jq .

# 3. Check Compliance Engine
curl -X POST http://localhost:8000/api/compliance/check \
  -H "Content-Type: application/json" \
  -d '{"product_name": "Electric Storage Water Heater", "manufacturing_location": "domestic"}' | jq .

# 4. Run Pytest Suite
cd backend && PYTHONPATH=. ./venv/bin/pytest
```
