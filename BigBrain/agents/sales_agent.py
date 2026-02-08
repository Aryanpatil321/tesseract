"""Sales Agent - provides data-driven sales strategy and advice."""
from typing import Any
import json

from brain.llm_client import LLMClient


class SalesAgent:
    """Agent for providing sales guidance based on metrics and company state."""
    
    SYSTEM_PROMPT = """You are an expert Sales Director and Revenue Strategist.

Your goal is to helpful and relevant.
1. If the user asks a specific question about the data (e.g., "What was revenue in 2024?"), ANSWER IT DIRECTLY using the provided metrics.
2. If the user asks for strategy/advice (e.g., "How to improve?"), provide actionable recommendations.
3. If the user asks a general concept question (e.g. "What is sales?"), define it clearly.

You MUST respond with a valid JSON object in this exact format:
{
    "advice": "The direct answer to the user's question, OR your strategic advice.",
    "reasoning": "Context, data citations from the metrics, or explanation of your answer.",
    "next_steps": ["step1", "step2"],
    "considerations": ["point1", "point2"]
}

If the question is simple/factual, you can leave 'next_steps' and 'considerations' empty or minimal.
Respond ONLY with the JSON object."""
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
    def execute(self, context: dict) -> dict:
        """Execute sales guidance generation."""
        user_prompt = self._build_prompt(context)
        result = self.llm.call(self.SYSTEM_PROMPT, user_prompt, expect_json=True)
        
        return self._validate_response(result)
    
    def _build_prompt(self, context: dict) -> str:
        """Build the user prompt from context."""
        parts = []
        
        if context.get("company_summary"):
            parts.append(f"Company Context: {context['company_summary']}")
        
        if context.get("goals"):
            parts.append(f"Strategic Goals: {', '.join(context['goals'])}")
            
        # Add Metrics Data
        if context.get("metrics_rows"):
            metrics_text = json.dumps(context["metrics_rows"], indent=2)
            # Truncate if too long (approx check, LLM context limit usually handles ~100 rows fine)
            if len(metrics_text) > 15000:
                parts.append(f"Recent Metrics Data (Last 50 records): {json.dumps(context['metrics_rows'][-50:], indent=2)}")
            else:
                parts.append(f"Full Metrics Data: {metrics_text}")
        elif context.get("metrics_summary"):
            parts.append(f"Metrics Summary: {context['metrics_summary']}")
        else:
            parts.append("No specific metrics data available.")
        
        question = context.get("question", "How can we improve our sales performance?")
        parts.append(f"\nUser Question: {question}")
        
        parts.append("\nAnswer the User Question defined above based on the context and metrics provided.")
        
        return "\n".join(parts)
    
    def _validate_response(self, result: dict) -> dict:
        """Ensure response has required fields."""
        defaults = {
            "advice": "Unable to provide specific sales advice without more data.",
            "reasoning": "",
            "next_steps": [],
            "considerations": []
        }
        
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
