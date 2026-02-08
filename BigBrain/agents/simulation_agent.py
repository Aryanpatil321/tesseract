"""Simulation Agent - simulates business scenarios."""
from typing import Any

from brain.llm_client import LLMClient


class SimulationAgent:
    """Agent for simulating business scenarios and predicting outcomes."""
    
    SYSTEM_PROMPT = """You are an expert business strategist and scenario analyst.
Your role is to simulate business scenarios and predict their outcomes.

1. If the user asks general questions (e.g., "What is simulate mode?", "How do I use this?"), provide a clear explanation in the "expected_outcome" field and set "is_simulation" to false. Leave projections empty.
2. If the user provides a scenario (e.g., "Raise prices by 10%"), simulate it and provide detailed projections.

You MUST respond with a valid JSON object in this exact format:
{
    "is_simulation": true/false,
    "expected_outcome": "Description of the outcome OR answer to the user's question",
    "risks": ["risk1", "risk2"],
    "impact": "High/Medium/Low with explanation (leave empty if not a simulation)",
    "confidence": "Percentage confidence (leave empty if not a simulation)",
    "projections": [
        {"label": "Estimated Revenue Impact", "amount": 50000},
        {"label": "Projected Cost Increase", "amount": 15000}
    ]
}

Consider:
- Current company state and resources
- Market conditions
- Historical patterns
- Risk factors
- Financial implications (estimate numbers for projections)

Respond ONLY with the JSON object, no additional text."""
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
    def execute(self, context: dict) -> dict:
        """Execute scenario simulation."""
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
            parts.append(f"Current Metrics: {context['metrics_summary']}")
        
        current_state = context.get("current_state", {})
        if current_state.get("issues"):
            parts.append(f"Active Issues: {len(current_state['issues'])}")
        if current_state.get("tasks"):
            parts.append(f"Active Tasks: {len(current_state['tasks'])}")
        
        parts.append(f"\nScenario to simulate: {context.get('scenario', 'No scenario provided')}")
        parts.append("\nPlease simulate this scenario and predict the outcome.")
        
        return "\n".join(parts)
    
    def _validate_response(self, result: dict) -> dict:
        """Ensure response has required fields."""
        defaults = {
            "is_simulation": True,
            "expected_outcome": "Unable to predict",
            "risks": [],
            "impact": "Unknown",
            "confidence": "N/A",
            "projections": []
        }
        
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
