"""Task agent for creating actionable tasks from decisions."""
import json
from typing import Any

from brain.llm_client import LLMClient


class TaskAgent:
    """Creates actionable tasks from strategic decisions."""
    
    name = "task"
    description = "task manager that breaks down decisions into actionable tasks"
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
    def execute(self, context: dict) -> dict:
        """
        Create tasks from decisions OR from user request.
        """
        decisions = context.get("decisions", [])
        existing_tasks = context.get("existing_tasks", [])
        goals = context.get("goals", [])
        question = context.get("question")
        
        # ─── CASE 1: User asked a direct question (Advisory/Meeting Mode) ───
        if question:
            system_prompt = """You are an expert executive assistant and task manager.
The user is asking for assistance, likely creating a task, sending an email, or scheduling a meeting.

If the user wants to SCHEDULE A MEETING or SEND AN EMAIL:
- Extract the recipient (email), subject/topic, and time/body.
- Create a task representing the email draft.
- Put the recipient email in the 'recipient' field.
- Use 'title' for the email Subject.
- Use 'description' for the email Body (include the time/details).

If the user just wants GENERAL TASKS:
- Suggest relevant tasks based on the query.

Respond ONLY with valid JSON in this format:
{
  "tasks": [
    {
      "id": "suggested_1",
      "title": "...",
      "description": "...",
      "priority": "low|medium|high",
      "status": "pending",
      "recipient": "user@example.com",
      "estimated_hours": 1
    }
  ],
  "advice": "Optional text explanation"
}"""

            user_prompt = f"""User Request: "{question}"

Company Goals: {json.dumps(goals)}

Generate actionable task/email draft."""
            
            result = self.llm.call(system_prompt, user_prompt)
            return self._validate_response(result)

        # ─── CASE 2: Background Mode (Decisions -> Tasks) ───
        if not decisions:
            return {"tasks": []}
        
        system_prompt = """You are a task management agent.
Break down strategic decisions into concrete, actionable tasks.
Each task should be specific, measurable, and achievable.

Respond ONLY with valid JSON:
{
  "tasks": [
    {
      "id": "task_1",
      "decision_id": "...",
      "title": "...",
      "description": "...",
      "priority": "low|medium|high",
      "status": "pending",
      "estimated_hours": 0
    }
  ]
}"""
        
        # Filter decisions that don't have tasks yet
        existing_decision_ids = {
            t.get("decision_id") for t in existing_tasks 
            if isinstance(t, dict)
        }
        pending_decisions = [
            d for d in decisions 
            if isinstance(d, dict) and d.get("id") not in existing_decision_ids
        ]
        
        if not pending_decisions:
            return {"tasks": []}
        
        user_prompt = f"""Company Goals: {json.dumps(goals)}

Decisions to break down into tasks:
{json.dumps(pending_decisions, indent=2)}

Existing tasks (avoid duplicates):
{json.dumps(existing_tasks, indent=2)}

Create actionable tasks for each decision."""
        
        result = self.llm.call(system_prompt, user_prompt)
        return self._validate_response(result)
    
    def _validate_response(self, result: dict) -> dict:
        """Ensure response has required fields."""
        if "tasks" not in result:
            result["tasks"] = []
        
        # Ensure each task has required fields
        for task in result.get("tasks", []):
            if isinstance(task, dict):
                task.setdefault("id", f"task_{id(task)}")
                task.setdefault("status", "pending")
                task.setdefault("priority", "medium")
        
        return result

    
    def analyze_meeting(self, transcript: str, context: dict = None) -> dict:
        """Analyze meeting transcript for actions and summaries."""
        system_prompt = """You are an expert executive assistant and project manager.
Analyze the provided meeting transcript.

Output a structured JSON response with:
1. "summary": Concise meeting summary.
2. "action_items": List of actionable tasks.
3. "email_drafts": List of emails that need to be sent based on the meeting.
4. "calendar_events": List of follow-up meetings mentioned.

Respond ONLY with valid JSON:
{
  "summary": "...",
  "action_items": [{"description": "...", "assignee": "...", "priority": "high|medium|low"}],
  "email_drafts": [{"to": "...", "subject": "...", "body": "..."}],
  "calendar_events": [{"title": "...", "start_time": "YYYY-MM-DDTHH:MM:SS", "duration_minutes": 60, "attendees": ["..."]}]
}"""

        user_prompt = f"""Meeting Transcript:
{transcript}

Context: {json.dumps(context) if context else 'None'}

Extract actionable intelligence."""

        result = self.llm.call(system_prompt, user_prompt)
        
        # Validate/Sanitize
        defaults = {"summary": "No summary generated", "action_items": [], "email_drafts": [], "calendar_events": []}
        for k, v in defaults.items():
            if k not in result:
                result[k] = v
                
        return result
