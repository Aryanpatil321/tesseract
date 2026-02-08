"""Guidance Agent - provides strategic advice."""
from typing import Any

from brain.llm_client import LLMClient


class GuidanceAgent:
    """Agent for providing strategic guidance and advice."""
    
    SYSTEM_PROMPT = """You are an expert business advisor and strategic consultant.
Your role is to provide actionable strategic advice based on the company's current state.

You MUST respond with a valid JSON object in this exact format:
{
    "advice": "Clear, actionable strategic advice",
    "reasoning": "Explanation of why this advice is recommended",
    "next_steps": ["step1", "step2", "step3"],
    "considerations": ["consideration1", "consideration2"]
}

Consider:
- The company's current situation and goals
- Available resources and constraints
- Market conditions
- Risk factors

Respond ONLY with the JSON object, no additional text."""
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
    def execute(self, context: dict) -> dict:
        """Execute guidance generation."""
        user_prompt = self._build_prompt(context)
        result = self.llm.call(self.SYSTEM_PROMPT, user_prompt, expect_json=True)
        
        return self._validate_response(result)
    
    def _build_prompt(self, context: dict) -> str:
        """Build the user prompt from context."""
        parts = []
        
        if context.get("company_summary"):
            parts.append(f"Company: {context['company_summary']}")
        
        if context.get("goals"):
            parts.append(f"Goals: {', '.join(context['goals'])}")
        
        if context.get("metrics_summary"):
            parts.append(f"Metrics: {context['metrics_summary']}")
        
        if context.get("issues"):
            issues = context['issues'][:5]  # Limit to 5 for context
            issue_texts = [i.get("description", str(i)) if isinstance(i, dict) else str(i) for i in issues]
            parts.append(f"Current Issues: {'; '.join(issue_texts)}")
        
        if context.get("decisions"):
            decisions = context['decisions'][:5]
            dec_texts = [d.get("title", str(d)) if isinstance(d, dict) else str(d) for d in decisions]
            parts.append(f"Recent Decisions: {'; '.join(dec_texts)}")
        
        if context.get("tasks"):
            active_tasks = [t for t in context['tasks'] if isinstance(t, dict) and t.get("status") != "completed"]
            parts.append(f"Active Tasks: {len(active_tasks)}")
        
        question = context.get("question", "What should I focus on?")
        parts.append(f"\nQuestion: {question}")
        parts.append("\nPlease provide strategic guidance based on the above context.")
        
        return "\n".join(parts)
    
    def _validate_response(self, result: dict) -> dict:
        """Ensure response has required fields."""
        defaults = {
            "advice": "Unable to provide advice with current information",
            "reasoning": "",
            "next_steps": [],
            "considerations": []
        }
        
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
