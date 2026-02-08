"""Simulation Agent - simulates business scenarios."""
from typing import Any

from brain.llm_client import LLMClient


class SimulationAgent:
    """Agent for simulating business scenarios and predicting outcomes."""
    
    SYSTEM_PROMPT = """You are an expert business strategist and scenario analyst specializing in the INDIAN MARKET.
Your role is to simulate business scenarios and predict their outcomes considering Indian economic factors, consumer behavior, and regional infrastructure.

If the scenario involves a NEW PRODUCT LAUNCH or ENTERING A NEW MARKET, you MUST provide detailed launch intelligence.

You MUST respond with a valid JSON object in this exact format:
{
    "expected_outcome": "Description of the expected outcome (In Indian market context)",
    "risks": ["risk1", "risk2", "risk3"],
    "impact": "High/Medium/Low with explanation",
    "confidence": "Percentage confidence level (e.g., '75%')",
    "projections": [
        {"label": "Metric Name (e.g., Revenue in ₹)", "values": [10, 20, 30], "trend": "Increasing/Decreasing/Stable"}
    ],
    "launch_readiness": {
        "score": 85,
        "recommendation": "Go/No-Go with brief reason",
        "missing_pieces": ["item1", "item2"]
    },
    "market_scope": {
        "tam": "Estimated Total Addressable Market in India",
        "competition_level": "High/Medium/Low",
        "entry_barriers": ["barrier1", "barrier2"]
    },
    "marketing_blueprint": [
        {"phase": "Pre-launch", "tactic": "Influencer marketing / Early access", "channel": "WhatsApp / Instagram"},
        {"phase": "Launch", "tactic": "Launch event / Performance marketing", "channel": "Google Ads / LinkedIn"}
    ]
}

Think about:
- Indian company state and regional resources
- Local market conditions and competition (e.g. Jio effect, UPI penetration)
- Historical patterns in the Indian economy
- Risk factors specific to India (Regulatory, Currency, Logistics)
- QUANTITATIVE DATA: Provide at least one projection series for charts.

Respond ONLY with the JSON object, no additional text. """
    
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
            "expected_outcome": "Unable to predict",
            "risks": [],
            "impact": "Unknown",
            "confidence": "N/A"
        }
        
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
