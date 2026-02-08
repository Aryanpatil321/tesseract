# BI Engine — AI-Powered Business Intelligence Platform

A full-stack application combining a **Next.js 15** frontend with a **FastAPI (BigBrain)** AI backend. The frontend provides a modern dashboard, onboarding wizard, and multi-mode AI chat interface. The backend uses **Groq (Llama-3.1-8b-instant)** to power 7 distinct AI analysis modes.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [API Integration — How It All Connects](#api-integration--how-it-all-connects)
  - [Frontend → Backend Flow](#frontend--backend-flow)
  - [API Client Layer](#api-client-layer)
  - [Mode Mapping](#mode-mapping)
- [API Endpoints Reference](#api-endpoints-reference)
  - [POST /mode/{mode_name}](#post-modemode_name)
  - [GET /state](#get-state)
  - [POST /state](#post-state)
  - [POST /sync](#post-sync)
  - [POST /upload/pdf](#post-uploadpdf)
  - [POST /upload/csv](#post-uploadcsv)
- [Frontend Pages & Store Connections](#frontend-pages--store-connections)
- [File Structure](#file-structure)

---

## Architecture Overview

```
┌─────────────────────────────┐        HTTP/JSON         ┌──────────────────────────────┐
│                             │ ◄──────────────────────►  │                              │
│   Next.js 15 Frontend       │      localhost:3000       │   BigBrain FastAPI Backend   │
│   (React 19 + Zustand)      │           ↔               │   (Python + Groq LLM)        │
│                             │      localhost:8000       │                              │
│  ┌──────────┐ ┌───────────┐ │                           │  ┌─────────────────────────┐ │
│  │ Zustand   │ │ API Layer │─┼───────────────────────── ┼──│  FastAPI Router         │ │
│  │ Stores    │ │ client.ts │ │                           │  │  routes.py              │ │
│  │           │ │ brain.ts  │ │                           │  └─────────┬───────────────┘ │
│  └──────────┘ └───────────┘ │                           │            │                 │
│                             │                           │  ┌─────────▼───────────────┐ │
│  Pages:                     │                           │  │  Orchestrator            │ │
│  /chat /dashboard           │                           │  │  → Agents (7 modes)     │ │
│  /onboarding /profile       │                           │  │  → State (JSON file)    │ │
│  /login /signup /settings   │                           │  │  → LLM Client (Groq)   │ │
└─────────────────────────────┘                           └──────────────────────────────┘
```

---

## Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | Next.js 15, React 19, TypeScript, Tailwind CSS 4 |
| State      | Zustand 5 (5 domain stores)                     |
| Charts     | Recharts                                        |
| Forms      | React Hook Form + Zod validation                |
| Animations | Framer Motion                                   |
| Backend    | Python, FastAPI, Uvicorn                         |
| AI/LLM     | Groq SDK → Llama-3.1-8b-instant                |
| Storage    | JSON file (`storage/state.json`), CSV/PDF files |

---

## Getting Started

### 1. Backend (BigBrain)

```bash
cd BigBrain

# Create virtual environment
python -m venv venv
source venv/bin/activate       # Linux/Mac
# venv\Scripts\activate        # Windows

# Install dependencies
pip install -r requirements.txt

# Set your Groq API key (optional — a default is in config.py)
export GROQ_API_KEY="your_key_here"

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at **http://localhost:8000**. Docs at **http://localhost:8000/docs**.

### 2. Frontend

```bash
# From project root
npm install
npm run dev
```

Frontend runs at **http://localhost:3000**.

---

## API Integration — How It All Connects

### Frontend → Backend Flow

```
User Action (e.g. sends chat message)
  ↓
Zustand Store (chatStore.sendMessage)
  ↓
brainApi.sendMessage(mode, input)          ← lib/api/brain.ts
  ↓
buildPayload(mode, input)                  ← builds mode-specific request body
  ↓
api.post(`/mode/${backendMode}`, payload)   ← lib/api/client.ts
  ↓
fetch("http://localhost:8000/mode/guidance", { body: { question: "..." } })
  ↓
FastAPI route handler                      ← BigBrain/api/routes.py
  ↓
process_mode("guidance", { question })     ← BigBrain/brain/orchestrator.py
  ↓
LLM call via Groq SDK                     ← BigBrain/brain/llm_client.py
  ↓
JSON response back to frontend
  ↓
formatResponse(mode, data)                 ← brain.ts formats for display
  ↓
Store updates → UI re-renders
```

### API Client Layer

Two files handle all backend communication:

#### `lib/api/client.ts` — Base HTTP Client

| Export        | Purpose                                              |
| ------------- | ---------------------------------------------------- |
| `api.get()`   | GET requests with JSON parsing, 30s timeout          |
| `api.post()`  | POST requests with JSON body, configurable timeout   |
| `api.upload()` | Multipart file upload via FormData                  |
| `ApiError`    | Custom error class with status code and response data |

Features:
- **AbortController** timeout (default 30s, 60s for AI mode calls)
- Automatic JSON serialization/deserialization
- Structured error handling with `ApiError` class
- Base URL from `NEXT_PUBLIC_API_URL` env var (defaults to `http://localhost:8000`)

#### `lib/api/brain.ts` — BigBrain Service Layer

| Export                    | Purpose                                |
| ------------------------- | -------------------------------------- |
| `brainApi.sendMessage()`  | Send chat to appropriate AI mode       |
| `brainApi.getState()`     | Fetch current company state            |
| `brainApi.updateState()`  | Push state updates to backend          |
| `brainApi.syncState()`    | Trigger a state sync/reload            |
| `brainApi.uploadPdf()`    | Upload PDF document for analysis       |
| `brainApi.uploadCsv()`    | Upload CSV data for metrics            |
| `brainApi.health()`       | Health check (GET /)                   |

### Mode Mapping

The frontend has 8 chat modes that map to 7 backend modes:

| Frontend Mode (`ChatMode`) | Backend Mode | Payload Field  | What It Does                        |
| -------------------------- | ------------ | -------------- | ----------------------------------- |
| `guidance`                 | `guidance`   | `question`     | Strategic business advice           |
| `competitor`               | `competitor` | `competitor`   | Competitor SWOT analysis            |
| `weekly-report`            | `weekly`     | *(none)*       | Weekly summary & recommendations    |
| `task-recommendation`      | `task`       | *(none)*       | AI-generated task recommendations   |
| `sales-propagation`        | `guidance`   | `question`     | Sales-contexted guidance            |
| `simulation`               | `simulation` | `scenario`     | Business scenario simulation        |
| `idea-lab`                 | `ideation`   | `idea`         | New idea feasibility analysis       |
| `execution`                | `task`       | *(none)*       | Task generation for execution       |

---

## API Endpoints Reference

Base URL: `http://localhost:8000`

### POST /mode/{mode_name}

Main AI endpoint. Accepts a mode name and optional payload fields.

**Valid modes:** `ideation`, `monitor`, `weekly`, `task`, `simulation`, `guidance`, `competitor`

**Request Body (all fields optional):**

```json
{
  "idea": "string",
  "industry": "string",
  "budget": "string",
  "timeline": "string",
  "scenario": "string",
  "question": "string",
  "competitor": "string"
}
```

**Example — Guidance mode:**

```bash
curl -X POST http://localhost:8000/mode/guidance \
  -H "Content-Type: application/json" \
  -d '{"question": "Should we expand to European markets?"}'
```

**Response varies by mode. Examples:**

Guidance response:
```json
{
  "advice": "Based on your current metrics...",
  "reasoning": "Your revenue growth of 15%...",
  "next_steps": ["Conduct market research", "Hire EU compliance lead"],
  "considerations": ["Currency risk", "GDPR compliance"]
}
```

Ideation response:
```json
{
  "feasibility": "High",
  "risks": ["Market saturation", "Capital requirements"],
  "cost_estimate": "$50,000 - $100,000",
  "timeline": "6-9 months",
  "recommendations": ["Start with MVP", "Partner with local firms"]
}
```

Simulation response:
```json
{
  "expected_outcome": "Revenue increase of 20-30%",
  "risks": ["Overextension", "Supply chain delays"],
  "impact": "High positive impact on growth metrics",
  "confidence": "Medium-High (72%)"
}
```

Competitor response:
```json
{
  "analysis": "Competitor X holds 35% market share...",
  "competitor_overview": "Founded in 2015...",
  "strengths": ["Strong brand", "Large customer base"],
  "weaknesses": ["Slow innovation", "High prices"],
  "opportunities": ["Underserved segments"],
  "threats": ["New entrants"],
  "recommendations": ["Differentiate on speed"]
}
```

Weekly response:
```json
{
  "summary": "This week showed steady growth...",
  "achievements": ["Revenue up 5%", "New client onboarded"],
  "concerns": ["Churn rate increasing"],
  "focus_areas": ["Customer retention"],
  "recommendations": ["Launch loyalty program"]
}
```

Task response:
```json
{
  "tasks": [
    {
      "id": "t1",
      "title": "Research EU regulations",
      "description": "Compile GDPR requirements...",
      "priority": "high",
      "status": "pending",
      "estimated_hours": 16
    }
  ]
}
```

---

### GET /state

Returns the current company state from `storage/state.json`.

**Response:**

```json
{
  "company_summary": "A SaaS startup focused on...",
  "goals": ["Increase revenue by 20%"],
  "metrics_summary": "Revenue: $500K, Churn: 3%",
  "issues": [{ "description": "High churn", "severity": "warning" }],
  "decisions": [],
  "tasks": [],
  "timeline": [],
  "last_run": "2026-02-08T10:00:00Z"
}
```

---

### POST /state

Update specific fields of the company state.

**Request Body (all fields optional):**

```json
{
  "company_summary": "Updated summary...",
  "goals": ["Goal 1", "Goal 2"],
  "metrics_summary": "New metrics...",
  "issues": [],
  "decisions": [],
  "tasks": []
}
```

**Response:**

```json
{
  "status": "updated",
  "state": { /* full updated state */ }
}
```

---

### POST /sync

Triggers a state reload/sync.

**Response:**

```json
{
  "status": "synced",
  "last_run": "2026-02-08T10:00:00Z"
}
```

---

### POST /upload/pdf

Upload a PDF file for text extraction and analysis. Extracted text is appended to `company_summary` in state.

**Request:** `multipart/form-data` with field name `file`

```bash
curl -X POST http://localhost:8000/upload/pdf \
  -F "file=@business_plan.pdf"
```

**Response:**

```json
{
  "status": "uploaded",
  "filename": "business_plan.pdf",
  "size": 245760,
  "text_extracted": true
}
```

---

### POST /upload/csv

Upload a CSV file as the metrics data source. Overwrites `data/metrics.csv`.

**Request:** `multipart/form-data` with field name `file`

```bash
curl -X POST http://localhost:8000/upload/csv \
  -F "file=@sales_data.csv"
```

**Response:**

```json
{
  "status": "uploaded",
  "filename": "sales_data.csv",
  "size": 12048,
  "rows_loaded": 150,
  "columns": ["date", "revenue", "customers", "churn_rate"]
}
```

---

## Frontend Pages & Store Connections

| Page             | Route          | Store(s) Used                  | Backend Calls                          |
| ---------------- | -------------- | ------------------------------ | -------------------------------------- |
| Landing          | `/`            | —                              | —                                      |
| Login            | `/login`       | `authStore`                    | — (local auth)                         |
| Sign Up          | `/signup`      | `authStore`                    | — (local auth)                         |
| Onboarding       | `/onboarding`  | `companyStore`                 | `uploadPdf`, `uploadCsv`, `syncState`  |
| Dashboard        | `/dashboard`   | `dashboardStore`, `companyStore` | `getState` (on mount + refresh)      |
| Chat             | `/chat`        | `chatStore`                    | `sendMessage` (per mode)               |
| Profile          | `/profile`     | `authStore`                    | —                                      |
| Settings         | `/settings`    | `uiStore`                      | —                                      |

### Zustand Stores

| Store            | File                     | Key Backend-Connected Methods                     |
| ---------------- | ------------------------ | ------------------------------------------------- |
| `chatStore`      | `lib/stores/chatStore.ts`      | `sendMessage(input)`, `checkBackendHealth()`  |
| `companyStore`   | `lib/stores/companyStore.ts`   | `uploadFile(file, type)`, `syncToBackend()`   |
| `dashboardStore` | `lib/stores/dashboardStore.ts` | `fetchDashboard()`, `runMonitor()`            |
| `authStore`      | `lib/stores/authStore.ts`      | — (local only)                                |
| `uiStore`        | `lib/stores/uiStore.ts`        | — (local only)                                |

---

## File Structure

```
myApp/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout with sidebar
│   ├── page.tsx                  # Landing page
│   ├── globals.css               # Tailwind + custom styles
│   ├── chat/page.tsx             # AI chat with 8 modes
│   ├── dashboard/page.tsx        # Metrics dashboard
│   ├── login/page.tsx            # Login form
│   ├── signup/page.tsx           # Registration form
│   ├── onboarding/page.tsx       # 4-step onboarding wizard
│   ├── profile/page.tsx          # User profile
│   └── settings/page.tsx         # App settings
├── components/                   # Reusable UI components
│   ├── Layout.tsx                # Sidebar + header wrapper
│   ├── chat/                     # Chat-specific cards
│   └── dashboard/                # Dashboard cards & modals
├── lib/
│   ├── api/
│   │   ├── client.ts             # Base HTTP client (fetch wrapper)
│   │   └── brain.ts              # BigBrain API service layer
│   ├── stores/                   # Zustand state stores
│   ├── types/                    # TypeScript type definitions
│   └── utils/                    # Utilities (cn helper)
├── BigBrain/                     # Python FastAPI backend
│   ├── main.py                   # App entry point + CORS setup
│   ├── config.py                 # API keys, paths, settings
│   ├── requirements.txt          # Python dependencies
│   ├── api/routes.py             # All API route handlers
│   ├── brain/                    # Core orchestration logic
│   │   ├── orchestrator.py       # Mode routing + processing
│   │   ├── llm_client.py         # Groq SDK wrapper
│   │   ├── state.py              # JSON state management
│   │   ├── memory.py             # Context memory
│   │   └── context_builder.py    # Prompt context assembly
│   ├── agents/                   # Specialized AI agents (7)
│   ├── loaders/                  # PDF & CSV file parsers
│   ├── data/                     # Uploaded data files
│   └── storage/state.json        # Persistent company state
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

---

## Environment Variables

| Variable              | Default                  | Description                   |
| --------------------- | ------------------------ | ----------------------------- |
| `NEXT_PUBLIC_API_URL`  | `http://localhost:8000`  | BigBrain backend URL          |
| `GROQ_API_KEY`         | *(set in config.py)*     | Groq API key for LLM access  |
