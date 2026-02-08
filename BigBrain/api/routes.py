"""FastAPI routes for AI Company Brain."""
import os
import json
import shutil
import uuid
from pathlib import Path
from datetime import datetime

from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import Optional, Any

from brain.orchestrator import process_mode
from brain.state import load_state, save_state
from storage.supabase_client import (
    save_uploaded_file,
    get_uploaded_files,
    delete_uploaded_file as sb_delete_file,
    save_metrics_rows,
    get_metrics_rows,
    save_alerts,
    get_alerts,
    mark_alert_read,
    save_dashboard_kpis,
    get_dashboard_kpis,
    load_company_state,
    save_company_state,
)
import config

router = APIRouter()

# ─── Storage paths ────────────────────────────────────────────────────────────
HISTORY_PATH = Path("storage/chat_history.json")
PROFILE_PATH = Path("storage/profile.json")
SETTINGS_PATH = Path("storage/settings.json")


# ─── Request Models ──────────────────────────────────────────────────────────

class ModeRequest(BaseModel):
    """Base request model for mode endpoints."""
    idea: Optional[str] = None
    industry: Optional[str] = None
    budget: Optional[str] = None
    timeline: Optional[str] = None
    scenario: Optional[str] = None
    question: Optional[str] = None
    competitor: Optional[str] = None


class StateUpdate(BaseModel):
    """Request model for state updates."""
    company_summary: Optional[str] = None
    goals: Optional[list[str]] = None
    metrics_summary: Optional[str] = None
    issues: Optional[list[dict]] = None
    decisions: Optional[list[dict]] = None
    tasks: Optional[list[dict]] = None


class TaskStatusUpdate(BaseModel):
    """Request model for updating a task's status."""
    status: str
    title: Optional[str] = None
    priority: Optional[str] = None


class ChatSessionSave(BaseModel):
    """Request model for saving a chat session."""
    id: str
    title: str
    mode: str
    messages: list[dict]
    timestamp: Optional[str] = None


class ProfileUpdate(BaseModel):
    """Request model for profile updates."""
    name: Optional[str] = None
    email: Optional[str] = None
    avatar: Optional[str] = None
    companyName: Optional[str] = None


class SettingsUpdate(BaseModel):
    """Request model for settings updates."""
    notifications_email: Optional[bool] = None
    notifications_alerts: Optional[bool] = None
    theme: Optional[str] = None


# Valid modes
VALID_MODES = ["ideation", "monitor", "weekly", "task", "simulation", "guidance", "competitor", "sales-propagation"]


# ─── JSON file helpers ───────────────────────────────────────────────────────

def _load_json(path: Path, default: Any = None) -> Any:
    """Load JSON from a file, returning default if missing/corrupt."""
    try:
        if path.exists():
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
    except (json.JSONDecodeError, OSError):
        pass
    return default if default is not None else {}


def _save_json(path: Path, data: Any) -> None:
    """Save data to a JSON file, creating parent dirs if needed."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


@router.post("/mode/{mode_name}")
async def handle_mode(mode_name: str, request: ModeRequest = ModeRequest()) -> dict:
    """
    Main entry point for all brain modes.
    
    Modes:
    - ideation: Evaluate new business ideas
    - monitor: Analyze current metrics and state
    - weekly: Generate weekly summary and recommendations
    - task: Generate tasks from decisions
    - simulation: Simulate a scenario
    - guidance: Get strategic advice
    - competitor: Analyze competition
    """
    if mode_name not in VALID_MODES:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid mode '{mode_name}'. Valid modes: {VALID_MODES}"
        )
    
    # Convert request to dict, excluding None values
    input_data = {k: v for k, v in request.model_dump().items() if v is not None}
    
    try:
        result = process_mode(mode_name, input_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/state")
async def get_state() -> dict:
    """Get the current company state."""
    return load_state()


@router.post("/state")
async def update_state(updates: StateUpdate) -> dict:
    """Update the company state."""
    state = load_state()
    
    update_dict = updates.model_dump(exclude_none=True)
    for key, value in update_dict.items():
        if key in state:
            state[key] = value
    
    save_state(state)
    return {"status": "updated", "state": state}


@router.post("/sync")
async def sync_state() -> dict:
    """Sync/refresh the state (triggers reload)."""
    state = load_state()
    save_state(state)
    return {"status": "synced", "last_run": state.get("last_run")}


# ─── File Upload Endpoints ───────────────────────────────────────────────────

UPLOAD_DIR = Path(config.DATA_DIR)


@router.post("/upload/pdf")
async def upload_pdf(file: UploadFile = File(...)) -> dict:
    """
    Upload a PDF document for analysis.
    Saves locally, extracts text, stores in Supabase, and updates company state.
    """
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    dest = UPLOAD_DIR / file.filename

    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Extract text
    from loaders import load_pdf
    text = load_pdf(str(dest))
    file_size = os.path.getsize(dest)

    # Save to Supabase
    sb_file = save_uploaded_file(
        filename=file.filename,
        file_type="pdf",
        file_size=file_size,
        extracted_text=text,
        content_preview=text[:500] if text else "",
    )

    if text:
        # Update company state in both local and Supabase
        state = load_state()
        docs = state.get("documents", [])
        docs.append({"name": file.filename, "type": "pdf", "content_preview": text[:500]})
        state["documents"] = docs
        existing = state.get("company_summary", "")
        state["company_summary"] = (existing + "\n\n[Document: " + file.filename + "]\n" + text[:2000]).strip()
        save_state(state)
        # Sync to Supabase
        save_company_state(state)

    return {
        "status": "uploaded",
        "filename": file.filename,
        "size": file_size,
        "text_extracted": len(text) > 0,
        "supabase_id": sb_file.get("id"),
    }


@router.post("/upload/csv")
async def upload_csv(file: UploadFile = File(...)) -> dict:
    """
    Upload a CSV data file for metrics analysis.
    Saves locally, parses rows, stores in Supabase, computes KPIs.
    """
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    dest = UPLOAD_DIR / file.filename

    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Also copy as the primary metrics source (skip if already named metrics.csv)
    metrics_dest = UPLOAD_DIR / "metrics.csv"
    if dest.resolve() != metrics_dest.resolve():
        shutil.copy2(dest, metrics_dest)

    # Load and preview
    from loaders import load_csv
    rows = load_csv(str(dest))
    file_size = os.path.getsize(dest)
    columns = list(rows[0].keys()) if rows else []

    # Save file metadata to Supabase
    sb_file = save_uploaded_file(
        filename=file.filename,
        file_type="csv",
        file_size=file_size,
        row_count=len(rows),
        columns=columns,
    )

    # Save parsed CSV rows to Supabase metrics_data
    file_id = sb_file.get("id")
    rows_saved = 0
    if file_id and rows:
        rows_saved = save_metrics_rows(file_id, rows)

    # Compute and save KPIs to Supabase
    if rows:
        kpis = _compute_kpis(rows)
        if kpis:
            save_dashboard_kpis(kpis)

    return {
        "status": "uploaded",
        "filename": file.filename,
        "size": file_size,
        "rows_loaded": len(rows),
        "rows_saved_to_supabase": rows_saved,
        "columns": columns,
        "supabase_id": file_id,
    }


# ─── Audio Upload Endpoint ───────────────────────────────────────────────────

@router.post("/upload/audio")
async def upload_audio(file: UploadFile = File(...)) -> dict:
    """
    Upload audio for meeting analysis.
    Transcribes audio -> Analyzes for tasks/emails/calendar -> Returns insights.
    """
    ALLOWED_EXTS = {".mp3", ".wav", ".m4a", ".mp4", ".mpeg", ".mpga", ".webm"}
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTS:
        raise HTTPException(status_code=400, detail=f"Invalid audio format. Allowed: {ALLOWED_EXTS}")

    # Save file
    AUDIO_DIR = UPLOAD_DIR / "audio"
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    temp_filename = f"{uuid.uuid4()}{ext}"
    dest = AUDIO_DIR / temp_filename
    
    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)
        
    # 1. Transcribe
    from brain.llm_client import LLMClient
    from agents.task_agent import TaskAgent
    
    llm = LLMClient()
    transcript = llm.transcribe_audio(str(dest))
    
    if "Error" in transcript and "transcribing" in transcript:
         # Cleanup and return error
        dest.unlink()
        return {"status": "error", "message": transcript}

    # 2. Analyze
    task_agent = TaskAgent(llm)
    analysis = task_agent.analyze_meeting(transcript)
    
    # Cleanup audio file to save space (optional, but good for privacy/storage)
    # dest.unlink() 

    return {
        "status": "analyzed",
        "filename": file.filename,
        "transcript": transcript,
        "analysis": analysis
    }



@router.delete("/upload/{filename}")
async def delete_uploaded_file(filename: str) -> dict:
    """Delete a previously uploaded file from disk and Supabase."""
    dest = UPLOAD_DIR / filename
    if dest.exists():
        dest.unlink()

    # Remove from Supabase
    sb_delete_file(filename)

    # Remove from state documents list
    state = load_state()
    docs = state.get("documents", [])
    state["documents"] = [d for d in docs if d.get("name") != filename]
    save_state(state)
    save_company_state(state)

    return {"status": "deleted", "filename": filename}


# ─── Metrics Endpoint ───────────────────────────────────────────────────────

@router.get("/metrics")
async def get_metrics() -> dict:
    """
    Return parsed metrics from Supabase (fallback to local CSV).
    Used by the dashboard to display real data.
    """
    # Try Supabase first
    rows = get_metrics_rows()

    # Fallback to local CSV
    if not rows:
        from loaders import load_csv
        metrics_path = UPLOAD_DIR / "metrics.csv"
        if metrics_path.exists():
            rows = load_csv(str(metrics_path))

    if not rows:
        return {"has_data": False, "rows": [], "kpis": {}}

    # Try cached KPIs from Supabase
    cached_kpis = get_dashboard_kpis()
    kpis = cached_kpis if cached_kpis else _compute_kpis(rows)

    return {
        "has_data": True,
        "rows": rows,
        "columns": list(rows[0].keys()) if rows else [],
        "row_count": len(rows),
        "kpis": kpis,
        "source": "supabase" if cached_kpis else "computed",
    }


def _compute_kpis(rows: list[dict]) -> dict:
    """Compute dashboard KPIs from CSV rows."""
    try:
        revenues = [float(r.get("revenue", 0)) for r in rows if r.get("revenue")]
        expenses = [float(r.get("expenses", 0)) for r in rows if r.get("expenses")]
        customers = [float(r.get("customers", 0)) for r in rows if r.get("customers")]
        churn_rates = [float(r.get("churn_rate", 0)) for r in rows if r.get("churn_rate")]

        latest_revenue = revenues[-1] if revenues else 0
        prev_revenue = revenues[-2] if len(revenues) >= 2 else latest_revenue
        revenue_change = ((latest_revenue - prev_revenue) / prev_revenue * 100) if prev_revenue else 0

        latest_customers = customers[-1] if customers else 0
        prev_customers = customers[-2] if len(customers) >= 2 else latest_customers
        customer_change = ((latest_customers - prev_customers) / prev_customers * 100) if prev_customers else 0

        avg_churn = sum(churn_rates) / len(churn_rates) if churn_rates else 0
        avg_deal = latest_revenue / latest_customers if latest_customers else 0

        total_revenue = sum(revenues)

        return {
            "total_revenue": round(total_revenue, 2),
            "latest_revenue": round(latest_revenue, 2),
            "revenue_change": round(revenue_change, 2),
            "total_customers": int(latest_customers),
            "customer_change": round(customer_change, 2),
            "avg_churn_rate": round(avg_churn * 100, 2),
            "avg_deal_size": round(avg_deal, 2),
            "revenue_trend": [{"date": r.get("date", ""), "value": float(r.get("revenue", 0))} for r in rows if r.get("revenue")],
            "customer_trend": [{"date": r.get("date", ""), "value": float(r.get("customers", 0))} for r in rows if r.get("customers")],
        }
    except (ValueError, ZeroDivisionError):
        return {}


# ─── Automation Endpoints ───────────────────────────────────────────────────

class EmailRequest(BaseModel):
    to: str
    subject: str
    body: str

class MeetingRequest(BaseModel):
    title: str
    start_time: str
    duration_minutes: int
    attendees: list[str]

@router.post("/automation/send-email")
async def trigger_send_email(request: EmailRequest) -> dict:
    """Send an email via the automation tool."""
    from tools.automation import send_email
    return send_email(request.to, request.subject, request.body)

@router.post("/automation/schedule-meeting")
async def trigger_schedule_meeting(request: MeetingRequest) -> dict:
    """Generate a meeting invite."""
    from tools.automation import generated_meeting_invite
    return generated_meeting_invite(request.title, request.start_time, request.duration_minutes, request.attendees)


@router.post("/meeting/execute-batch")
async def execute_meeting_actions(actions: dict) -> dict:
    """Batch execute emails and calendar events from a meeting analysis."""
    from tools.automation import send_email, generated_meeting_invite
    
    results = {"emails": [], "calendar": []}
    
    for email in actions.get("emails", []):
        res = send_email(email["to"], email["subject"], email["body"])
        results["emails"].append(res)
        
    for event in actions.get("calendar", []):
        res = generated_meeting_invite(event["title"], event["start_time"], event.get("duration_minutes", 60), event.get("attendees", []))
        results["calendar"].append(res)
        
    return {"status": "batch_completed", "results": results}


@router.post("/meeting/sync-state")
async def sync_meeting_to_state(insights: dict) -> dict:
    """Sync meeting strategy insights to the company state."""
    state = load_state()
    
    # 1. Update Company Summary
    if insights.get("summary_update"):
        existing = state.get("company_summary", "")
        state["company_summary"] = (existing + "\n\n[Meeting Insight " + datetime.now().strftime("%Y-%m-%d") + "]\n" + insights["summary_update"]).strip()
        
    # 2. Add Key Decisions
    if insights.get("key_decisions"):
        for dec in insights["key_decisions"]:
            state.setdefault("decisions", []).append({
                "id": f"meeting_{uuid.uuid4().hex[:4]}",
                "title": dec,
                "description": "Captured from meeting audio",
                "priority": "medium",
                "status": "pending",
                "date": datetime.now().isoformat()
            })
            
    # 3. Add Action Items as Tasks
    if insights.get("action_items"):
        for item in insights["action_items"]:
            state.setdefault("tasks", []).append({
                "id": f"task_{uuid.uuid4().hex[:4]}",
                "title": item.get("description", "Untitled Task"),
                "description": f"Assigned to {item.get('assignee', 'Unassigned')}. Automated from meeting.",
                "priority": item.get("priority", "medium"),
                "status": "pending",
                "date": datetime.now().isoformat()
            })
            
    # 4. Handle Moats/Gaps (Metadata or Summary extension)
    if insights.get("market_gaps") or insights.get("competitive_moats"):
        meta = state.setdefault("business_metadata", {})
        meta.setdefault("market_gaps", []).extend(insights.get("market_gaps", []))
        meta.setdefault("competitive_moats", []).extend(insights.get("competitive_moats", []))

    save_state(state)
    save_company_state(state)
    
    return {"status": "synced", "updates": insights}


# ─── Task Management Endpoints ──────────────────────────────────────────────

@router.patch("/task/{task_id}")
async def update_task(task_id: str, update: TaskStatusUpdate) -> dict:
    """Update a task's status (approve, reject, complete, etc.)."""
    state = load_state()
    tasks = state.get("tasks", [])

    found = False
    for task in tasks:
        if isinstance(task, dict) and task.get("id") == task_id:
            task["status"] = update.status
            if update.title:
                task["title"] = update.title
            if update.priority:
                task["priority"] = update.priority
            found = True
            break

    if not found:
        raise HTTPException(status_code=404, detail=f"Task '{task_id}' not found.")

    save_state(state)
    return {"status": "updated", "task_id": task_id, "new_status": update.status}


# ─── Chat History Endpoints ─────────────────────────────────────────────────

@router.get("/history")
async def get_chat_history() -> dict:
    """Get all saved chat sessions."""
    sessions = _load_json(HISTORY_PATH, [])
    return {"sessions": sessions}


@router.post("/history")
async def save_chat_session(session: ChatSessionSave) -> dict:
    """Save or update a chat session."""
    sessions = _load_json(HISTORY_PATH, [])

    session_data = session.model_dump()
    session_data["timestamp"] = session_data.get("timestamp") or datetime.now().isoformat()

    # Update if same id exists, else append
    updated = False
    for i, s in enumerate(sessions):
        if s.get("id") == session_data["id"]:
            sessions[i] = session_data
            updated = True
            break
    if not updated:
        sessions.insert(0, session_data)

    # Keep max 50 sessions
    sessions = sessions[:50]
    _save_json(HISTORY_PATH, sessions)

    return {"status": "saved", "session_id": session_data["id"]}


@router.delete("/history/{session_id}")
async def delete_chat_session(session_id: str) -> dict:
    """Delete a chat session."""
    sessions = _load_json(HISTORY_PATH, [])
    original_len = len(sessions)
    sessions = [s for s in sessions if s.get("id") != session_id]

    if len(sessions) == original_len:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found.")

    _save_json(HISTORY_PATH, sessions)
    return {"status": "deleted", "session_id": session_id}


# ─── Profile Endpoints ──────────────────────────────────────────────────────

@router.get("/profile")
async def get_profile() -> dict:
    """Get user profile."""
    profile = _load_json(PROFILE_PATH, {
        "name": "",
        "email": "",
        "avatar": "",
        "companyName": "",
    })
    return profile


@router.post("/profile")
async def update_profile(update: ProfileUpdate) -> dict:
    """Update user profile."""
    profile = _load_json(PROFILE_PATH, {
        "name": "",
        "email": "",
        "avatar": "",
        "companyName": "",
    })
    update_dict = update.model_dump(exclude_none=True)
    profile.update(update_dict)
    _save_json(PROFILE_PATH, profile)
    return {"status": "updated", "profile": profile}


# ─── Settings Endpoints ─────────────────────────────────────────────────────

@router.get("/settings")
async def get_settings() -> dict:
    """Get user settings/preferences."""
    settings = _load_json(SETTINGS_PATH, {
        "notifications_email": True,
        "notifications_alerts": True,
        "theme": "dark",
    })
    return settings


@router.post("/settings")
async def update_settings(update: SettingsUpdate) -> dict:
    """Update user settings."""
    settings = _load_json(SETTINGS_PATH, {
        "notifications_email": True,
        "notifications_alerts": True,
        "theme": "dark",
    })
    update_dict = update.model_dump(exclude_none=True)
    settings.update(update_dict)
    _save_json(SETTINGS_PATH, settings)
    return {"status": "updated", "settings": settings}


# ─── Supabase Data Endpoints ────────────────────────────────────────────────

@router.get("/supabase/files")
async def get_supabase_files(file_type: str = None) -> dict:
    """Get all uploaded files from Supabase."""
    files = get_uploaded_files(file_type)
    return {"files": files, "count": len(files)}


@router.get("/supabase/alerts")
async def get_supabase_alerts(limit: int = 50) -> dict:
    """Get AI-generated alerts from Supabase."""
    alerts_list = get_alerts(limit)
    return {"alerts": alerts_list, "count": len(alerts_list)}


@router.patch("/supabase/alerts/{alert_id}/read")
async def mark_supabase_alert_read(alert_id: str) -> dict:
    """Mark an alert as read in Supabase."""
    success = mark_alert_read(alert_id)
    return {"status": "updated" if success else "not_found", "alert_id": alert_id}


@router.get("/supabase/kpis")
async def get_supabase_kpis() -> dict:
    """Get cached dashboard KPIs from Supabase."""
    kpis = get_dashboard_kpis()
    return {"has_data": kpis is not None, "kpis": kpis or {}}


@router.get("/supabase/state")
async def get_supabase_state() -> dict:
    """Get company state from Supabase."""
    return load_company_state()


@router.post("/supabase/sync")
async def sync_to_supabase() -> dict:
    """Sync local state to Supabase (one-way push)."""
    state = load_state()
    saved = save_company_state(state)
    return {"status": "synced", "last_run": saved.get("last_run")}


@router.post("/supabase/process")
async def process_and_store() -> dict:
    """
    Full pipeline: Read data from Supabase → Run AI analysis → Store results back.
    This is the main endpoint that ties everything together.
    """
    # 1. Load company state from Supabase
    state = load_company_state()

    # 2. Load metrics from Supabase
    metrics_rows = get_metrics_rows()
    if metrics_rows:
        state["_metrics_data"] = metrics_rows

    # 3. Run monitor mode (AI analysis)
    from brain.orchestrator import process_mode
    result = process_mode("monitor", {})

    # 4. Save alerts to Supabase
    issues = result.get("issues", [])
    if issues:
        save_alerts(issues)

    # 5. Recompute and save KPIs
    if metrics_rows:
        kpis = _compute_kpis(metrics_rows)
        if kpis:
            save_dashboard_kpis(kpis)

    # 6. Sync state to Supabase
    updated_state = load_state()
    save_company_state(updated_state)

    return {
        "status": "processed",
        "issues_found": len(issues),
        "metrics_rows": len(metrics_rows),
        "state_synced": True,
    }
