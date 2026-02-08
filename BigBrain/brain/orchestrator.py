"""Brain Orchestrator - the stateful core that coordinates all modes."""
from datetime import datetime
from typing import Any

from .state import load_state, save_state, append_timeline
from .mode_router import handle_mode

# Try to import Supabase sync (optional dependency)
try:
    from storage.supabase_client import (
        save_company_state,
        save_alerts,
        save_dashboard_kpis,
        get_metrics_rows,
    )
    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False


def process_mode(mode: str, input_data: dict) -> dict:
    """
    Main entry point for processing any mode.
    
    Steps:
    1. Load state
    2. Route to mode handler
    3. Build context (done in mode_router)
    4. Call agent (done in mode_router)
    5. Update state if needed
    6. Append timeline
    7. Save state
    8. Return response
    
    Args:
        mode: Mode name
        input_data: Input data from API request
        
    Returns:
        Structured JSON response
    """
    # 1. Load state
    state = load_state()
    
    # 2-4. Route mode, build context, call agent
    result = handle_mode(mode, input_data, state)
    
    # 5. Update state based on mode results
    should_update = _should_update_state(mode, result)
    if should_update:
        _update_state_from_result(state, mode, result)
    
    # 6. Append timeline
    append_timeline({
        "mode": mode,
        "input": input_data,
        "result_summary": _summarize_result(result),
        "state_updated": should_update
    })
    
    # 7. Save state
    save_state(state)
    
    # 8. Sync to Supabase
    if SUPABASE_AVAILABLE:
        try:
            save_company_state(state)
            # Save any new issues as alerts
            if result.get("issues"):
                save_alerts(result["issues"])
        except Exception as e:
            print(f"[Supabase sync] Warning: {e}")
    
    # 9. Return response
    return result


def _should_update_state(mode: str, result: dict) -> bool:
    """Determine if state should be updated based on mode."""
    # Ideation mode doesn't update main state (sandbox)
    if mode == "ideation":
        return False
    
    # Task and Sales modes update state with new items
    if mode in ["task", "sales-propagation"]:
        return True
    
    # Monitor/weekly modes update if issues or metrics found
    if mode in ["monitor", "weekly"]:
        return bool(result.get("issues") or result.get("metrics_summary") or result.get("decisions"))
    
    return False


def _update_state_from_result(state: dict, mode: str, result: dict) -> None:
    """Update state based on mode result."""
    if mode == "task" and result.get("tasks"):
        # Append new tasks
        existing_ids = {t.get("id") for t in state.get("tasks", []) if isinstance(t, dict)}
        for task in result["tasks"]:
            if isinstance(task, dict) and task.get("id") not in existing_ids:
                state.setdefault("tasks", []).append(task)
    
    if mode == "sales-propagation" and result.get("leads"):
        # Log leads in state if needed
        state.setdefault("sales_leads", []).extend(result["leads"])

    if result.get("issues"):
        state.setdefault("issues", []).extend(result["issues"])
    
    if result.get("decisions"):
        state.setdefault("decisions", []).extend(result["decisions"])
    
    if result.get("metrics_summary"):
        state["metrics_summary"] = result["metrics_summary"]


def _summarize_result(result: dict) -> str:
    """Create a brief summary of the result for timeline."""
    parts = []
    
    if "feasibility" in result:
        parts.append(f"Feasibility: {result['feasibility'][:50]}...")
    if "tasks" in result:
        parts.append(f"Tasks: {len(result['tasks'])}")
    if "leads" in result:
        parts.append(f"Leads/Prospects: {len(result['leads'])}")
    if "issues" in result:
        parts.append(f"Issues: {len(result['issues'])}")
    if "decisions" in result:
        parts.append(f"Decisions: {len(result['decisions'])}")
    if "expected_outcome" in result:
        parts.append(f"Outcome: {result['expected_outcome'][:50]}...")
    if "advice" in result:
        parts.append(f"Guidance provided")
    
    return "; ".join(parts) if parts else "Completed"
