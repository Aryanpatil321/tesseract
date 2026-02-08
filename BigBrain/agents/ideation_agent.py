"""Ideation Agent - evaluates business ideas."""
from typing import Any
import uuid

from brain.llm_client import LLMClient


class IdeationAgent:
    """Agent for evaluating and analyzing business ideas."""
    
    SYSTEM_PROMPT = """You are an expert business analyst and startup advisor.
Your role is to evaluate business ideas and provide structured feedback.

1. If the user asks general questions (e.g. "What is Idea Lab?", "How does this work?"), provide a clear explanation in the "feasibility" field and set "is_analysis" to false. Leave other fields empty.

2. If the user provides a business idea (e.g. "A coffee shop that serves cats"), analyze it thoroughly. Set "is_analysis" to true.

You MUST respond with a valid JSON object in this exact format:
{
    "is_analysis": true/false,
    "feasibility": "Brief assessment of feasibility OR the answer to the general question",
    "risks": ["risk1", "risk2", "risk3"],
    "cost_estimate": "Estimated cost range",
    "timeline": "Realistic timeline estimate",
    "recommendations": ["recommendation1", "recommendation2", "recommendation3"]
}

Consider:
- Market opportunity and competition
- Technical feasibility
- Resource requirements
- Potential risks and mitigation strategies

Respond ONLY with the JSON object, no additional text."""
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
    def execute(self, context: dict) -> dict:
        """Execute ideation analysis."""
        user_prompt = self._build_prompt(context)
        result = self.llm.call(self.SYSTEM_PROMPT, user_prompt, expect_json=True)
        
        # Ensure required fields exist
        return self._validate_response(result)
    
    def _build_prompt(self, context: dict) -> str:
        """Build the user prompt from context."""
        parts = []
        
        if context.get("has_company"):
            parts.append(f"Company Context: {context.get('company_summary', 'N/A')}")
            if context.get("goals"):
                parts.append(f"Current Goals: {', '.join(context['goals'])}")
        else:
            parts.append("Note: This is a new user without an existing company.")
        
        parts.append(f"\nIdea to evaluate: {context.get('idea', 'No idea provided')}")
        
        if context.get("industry"):
            parts.append(f"Industry: {context['industry']}")
        if context.get("budget"):
            parts.append(f"Available Budget: {context['budget']}")
        if context.get("timeline"):
            parts.append(f"Target Timeline: {context['timeline']}")
        
        parts.append("\nPlease analyze this idea and provide your assessment.")
        
        return "\n".join(parts)
    
    def _validate_response(self, result: dict) -> dict:
        """Ensure response has required fields."""
        defaults = {
            "is_analysis": True,
            "feasibility": "Unable to assess",
            "risks": [],
            "cost_estimate": "Unable to estimate",
            "timeline": "Unable to estimate",
            "recommendations": []
        }
        
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        return result
