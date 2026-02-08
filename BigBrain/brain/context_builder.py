"""Context builder - builds context for each mode."""
from typing import Any
from pathlib import Path

from loaders import load_csv, load_pdf
import config


def build_ideation_context(state: dict, input_data: dict) -> dict:
    """
    Build context for ideation mode.
    
    Supports both users with and without existing company state.
    Creates sandbox context if no company exists.
    """
    has_company = bool(state.get("company_summary"))
    
    context = {
        "has_company": has_company,
        "idea": input_data.get("idea", ""),
        "industry": input_data.get("industry", ""),
        "budget": input_data.get("budget", ""),
        "timeline": input_data.get("timeline", ""),
    }
    
    if has_company:
        context["company_summary"] = state.get("company_summary", "")
        context["goals"] = state.get("goals", [])
        context["current_tasks"] = state.get("tasks", [])
    
    return context



from storage.supabase_client import get_latest_weekly_report, get_metrics_rows

def build_sales_context(state: dict, input_data: dict) -> dict:
    """Build context for sales mode with full metrics access."""
    # Fetch all metrics from Supabase
    metrics_rows = get_metrics_rows()
    
    return {
        "company_summary": state.get("company_summary", ""),
        "goals": state.get("goals", []),
        "metrics_rows": metrics_rows,
        "metrics_summary": state.get("metrics_summary", ""),
        "question": input_data.get("question", ""),
    }


def build_strategy_context(state: dict) -> dict:
    """Build context for strategy/weekly mode."""
    return {
        "company_summary": state.get("company_summary", ""),
        "goals": state.get("goals", []),
        "metrics_summary": state.get("metrics_summary", ""),
        "issues": state.get("issues", []),
        "decisions": state.get("decisions", []),
        "tasks": state.get("tasks", []),
        "timeline": state.get("timeline", [])[-5:],
        "previous_report": get_latest_weekly_report(),
    }


def build_monitor_context(state: dict) -> dict:
    """Build context for monitor mode."""
    # Load metrics if available
    metrics = []
    metrics_path = Path(config.DATA_DIR) / "metrics.csv"
    if metrics_path.exists():
        metrics = load_csv(str(metrics_path))
    
    return {
        "company_summary": state.get("company_summary", ""),
        "goals": state.get("goals", []),
        "metrics": metrics,
        "previous_summary": state.get("metrics_summary", ""),
        "issues": state.get("issues", []),
    }


def build_simulation_context(state: dict, input_data: dict) -> dict:
    """Build context for simulation mode."""
    return {
        "company_summary": state.get("company_summary", ""),
        "goals": state.get("goals", []),
        "metrics_summary": state.get("metrics_summary", ""),
        "current_state": {
            "issues": state.get("issues", []),
            "decisions": state.get("decisions", []),
            "tasks": state.get("tasks", []),
        },
        "scenario": input_data.get("scenario", ""),
    }


def build_guidance_context(state: dict, input_data: dict = None) -> dict:
    """Build context for guidance mode."""
    context = {
        "company_summary": state.get("company_summary", ""),
        "goals": state.get("goals", []),
        "metrics_summary": state.get("metrics_summary", ""),
        "issues": state.get("issues", []),
        "decisions": state.get("decisions", []),
        "tasks": state.get("tasks", []),
    }
    
    if input_data:
        context["question"] = input_data.get("question", "")
    
    return context


def build_competitor_context(state: dict, input_data: dict) -> dict:
    """Build context for competitor analysis mode."""
    return {
        "company_summary": state.get("company_summary", ""),
        "goals": state.get("goals", []),
        "documents": state.get("documents", []),
        "industry": input_data.get("industry", ""),
        "competitor": input_data.get("competitor", ""),
        "question": input_data.get("question", ""),
    }


def build_task_context(state: dict, input_data: dict = None) -> dict:
    """Build context for task generation mode."""
    context = {
        "decisions": state.get("decisions", []),
        "existing_tasks": state.get("tasks", []),
        "goals": state.get("goals", []),
    }
    
    if input_data:
        context["question"] = input_data.get("question", "")
        
    return context
