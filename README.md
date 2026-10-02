# BIS Standards Copilot

**Smart India Hackathon 2026** | **Problem Statement ID:** 26107  
**Theme:** Smart Automation | **Team Name:** Apoclypze (Team ID: 176783)

---

## 📌 Executive Summary
**BIS Standards Copilot** is an AI-powered intelligent regulatory assistant designed for Indian manufacturers, MSMEs, importers, consumers, and certification officers. It translates complex Bureau of Indian Standards (BIS) documents, Quality Control Orders (QCOs), testing protocols, and certification processes (Scheme-I / ISI Mark, CRS, FMCS) into clear, actionable, source-cited roadmaps.

---

## 🏛️ System Architecture Overview

```
                      +-----------------------------+
                      |   Next.js 14 Frontend UI    |
                      | (Tailwind CSS, TypeScript)  |
                      +--------------+--------------+
                                     |
                                REST API
                                     v
                      +-----------------------------+
                      |      FastAPI Backend        |
                      |   (Pydantic, SQLAlchemy)    |
                      +--------------+--------------+
                                     |
           +-------------------------+-------------------------+
           |                         |                         |
           v                         v                         v
+--------------------+    +--------------------+    +--------------------+
|  Deterministic     |    |   Hybrid Search    |    |  Grounded LLM      |
|  Compliance Rules  |    |  (BM25 + pgvector) |    |  Generation Engine |
+--------------------+    +--------------------+    +--------------------+
           \                         |                         /
            +------------------------+------------------------+
                                     |
                                     v
                      +-----------------------------+
                      |   PostgreSQL 16 + pgvector  |
                      |   (SQLite local fallback)   |
                      +-----------------------------+
```

---

## 🚀 Quickstart Guide

### Prerequisites
- Python 3.9+
- Node.js 18+ (Node 20+ recommended)
- Docker & Docker Compose (Optional for containerized deployment)

### 1. Backend Setup & Run

```bash
# Navigate to backend directory
cd backend

# Create and activate Python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
- Swagger Interactive Documentation: [http://localhost:8000/api/docs](http://localhost:8000/api/docs)
- Health Check: [http://localhost:8000/api/health](http://localhost:8000/api/health)

### 2. Frontend Setup & Run

```bash
# In a new terminal, navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start development server
npm run dev
```
- Web Application: [http://localhost:3000](http://localhost:3000)

### 3. Docker Compose (Full Stack)

```bash
docker-compose up --build
```

---

## 🧪 Automated Testing

Execute the comprehensive backend test suite:

```bash
cd backend
source venv/bin/activate
PYTHONPATH=. pytest tests/
```

---

## 📋 Verified API Endpoints (Milestone 1)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System telemetry, DB engine, and LLM readiness |
| `POST` | `/api/chat` | Conversational assistant with structured citations |
| `POST` | `/api/compliance/check` | Deterministic product-to-standard & QCO matcher |
| `POST` | `/api/search` | Search Indian Standards by keyword or IS code |
| `GET` | `/api/standards/{is_no}`| Fetch verified standard details and status |
| `GET` | `/api/qcos` | List Quality Control Orders and enforcement dates |
| `GET` | `/api/sources` | Official BIS data source catalog & sync telemetry |
| `POST` | `/api/admin/ingest` | Trigger source ingestion pipeline |
| `GET` | `/api/admin/ingestion-status` | Inspect live ingestion telemetry |
