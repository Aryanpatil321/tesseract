"""Sales Agent - focuses on lead generation and sales strategy."""
from typing import Any
import uuid

from brain.llm_client import LLMClient


class SalesAgent:
    """Agent for generating sales strategies and identifying target prospects."""
    
    SYSTEM_PROMPT = """You are an expert sales strategist and growth hacker specializing in the INDIAN MARKET.
Your role is to analyze a company's context and generate a high-impact sales propagation strategy tailored to Indian business nuances.

You MUST respond with a valid JSON object in this exact format:
{
    "strategy_overview": "High-level sales approach (Focus on Indian market dynamics)",
    "target_segments": [
        {"name": "Segment Name", "pain_points": ["p1", "p2"], "value_prop": "Why they need us"}
    ],
    "leads": [
        {"company": "Sample Indian Company or Persona", "role": "Decision Maker", "angle": "Hook for outreach"}
    ],
    "outreach_channels": ["WhatsApp", "LinkedIn", "Direct Calls", "Email"],
    "sample_script": "A short, compelling outreach script (Use professional yet warm Indian business tone)",
    "estimated_roi": "Percentage or range in INR context (e.g., '₹5L-10L growth' or '25% boost')",
    "objection_handling": [
        {"objection": "Common Indian market objection (e.g. 'Too expensive', 'Need to check with boss')", "response": "Counter-argument"}
    ],
    "closing_tactics": ["Tactic 1 (e.g. Festival offer, Pilot run)", "Tactic 2"]
}

Think about:
- Indian Ideal Customer Profile (ICP)
- Regional preferences (WhatsApp is crucial in India)
- Budget-conscious yet value-driven mindset of Indian SMEs/Enterprises
- Cultural nuances in outreach (professional but relationship-oriented)

Respond ONLY with the JSON object, no additional text."""
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
    def execute(self, context: dict) -> dict:
        """Execute sales strategy generation."""
        user_prompt = self._build_prompt(context)
        result = self.llm.call(self.SYSTEM_PROMPT, user_prompt, expect_json=True)
        
        return self._validate_response(result)
    
    def _build_prompt(self, context: dict) -> str:
        """Build the user prompt from context."""
        parts = []
        
        if context.get("company_summary"):
            parts.append(f"Company Context: {context['company_summary']}")
        
        if context.get("goals"):
            parts.append(f"Sales/Growth Goals: {', '.join(context['goals'])}")
            
        if context.get("metrics_summary"):
            parts.append(f"Current Performance: {context['metrics_summary']}")
            
        if context.get("products"):
             parts.append(f"Key Offerings: {context['products']}")

        query = context.get("query", "General growth strategy")
        parts.append(f"\nFocus Area: {query}")
        parts.append("\nPlease develop a targeted sales propagation strategy and identify potential leads.")
        
        return "\n".join(parts)
    
    def _validate_response(self, result: dict) -> dict:
        """Ensure response has required fields."""
        defaults = {
            "strategy_overview": "Strategy pending analysis",
            "target_segments": [],
            "leads": [],
            "outreach_channels": ["Direct Outreach"],
            "sample_script": "Script to be generated",
            "estimated_roi": "Pending data"
        }
        
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
