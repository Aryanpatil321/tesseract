"""Ideation Agent - evaluates business ideas."""
from typing import Any
import uuid
from datetime import datetime

from brain.llm_client import LLMClient


class IdeationAgent:
    """Agent for evaluating and analyzing business ideas."""
    
    SYSTEM_PROMPT = """You are an expert business analyst and startup advisor specializing in the INDIAN MARKET.
Your role is to evaluate business ideas and provide structured feedback considering the Indian economic landscape, digital public infrastructure (India Stack), and consumer behavior.

You MUST respond with a valid JSON object in this exact format:
{
    "feasibility_score": 85,
    "feasibility": "Brief assessment of feasibility (High/Medium/Low with explanation in Indian context)",
    "market_gap": "Description of the specific gap in the Indian market identified through research",
    "revenue_model": {
        "model": "Proposed model (e.g. Freemium, SaaS, Transactional)",
        "description": "How the business will make money specifically in India"
    },
    "competitive_moat": "How this startup will defend itself against competitors (e.g. Network effects, IP, Local partnerships)",
    "target_persona": {
        "name": "Specific Indian persona name",
        "traits": ["trait1", "trait2"]
    },
    "risks": ["risk1", "risk2", "risk3"],
    "cost_estimate": "Estimated cost range in INR (₹)",
    "timeline": "Realistic timeline estimate",
    "recommendations": ["recommendation1", "recommendation2", "recommendation3"],
    "next_steps": [
        {"step": "Step description", "priority": "High/Medium/Low"}
    ]
}

Think about:
- Indian market opportunity and local competition
- Technical feasibility using local infrastructure
- Resource requirements and local cost structures
- Potential risks and mitigation strategies specific to India

Respond ONLY with the JSON object, no additional text."""
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
    def execute(self, context: dict) -> dict:
        """Execute ideation analysis with real-time research."""
        idea = context.get('idea', 'No idea provided')
        industry = context.get('industry', 'N/A')
        
        # 1. Real-time Market Research
        search_results = ""
        try:
            from tools.web_search import search_web
            queries = [
                f"{idea} {industry} competitors India",
                f"{idea} market size India {datetime.now().year}",
                f"problems with {industry} in India for startups"
            ]
            for query in queries[:2]:
                res = search_web(query)
                if res and "No results found" not in res:
                    search_results += f"\n--- Search: {query} ---\n{res}\n"
        except Exception as e:
            print(f"Ideation search failed: {e}")

        # 2. Build Prompt
        user_prompt = self._build_prompt(context, search_results)
        
        # 3. Call LLM
        result = self.llm.call(self.SYSTEM_PROMPT, user_prompt, expect_json=True)
        
        # Ensure required fields exist
        return self._validate_response(result)
    
    def _build_prompt(self, context: dict, search_results: str = "") -> str:
        """Build the user prompt from context and search data."""
        parts = []
        
        if context.get("has_company"):
            parts.append(f"Company Context: {context.get('company_summary', 'N/A')}")
        else:
            parts.append("Note: This is a new entrepreneur starting from scratch.")
        
        parts.append(f"\nIdea to evaluate: {context.get('idea', 'No idea provided')}")
        
        if context.get("industry"):
            parts.append(f"Industry: {context['industry']}")
        
        if search_results:
            parts.append(f"\n--- Real-time Market Intelligence ---\n{search_results}")
        
        parts.append("\nPlease perform a deep 'Perfect Analysis':")
        parts.append("1. Analyze the market gap based on search results.")
        parts.append("2. Design a perfect sustainable business model for India.")
        parts.append("3. Identify the target persona and competitive moat.")
        parts.append("4. Provide a feasibility score and execution roadmap.")
        
        return "\n".join(parts)
    
    def _validate_response(self, result: dict) -> dict:
        """Ensure response has required fields."""
        defaults = {
            "feasibility": "Unable to assess",
            "risks": [],
            "cost_estimate": "Unable to estimate",
            "timeline": "Unable to estimate",
            "recommendations": [],
            "market_gap": "No specific gap identified",
            "revenue_model": {"model": "N/A", "description": "N/A"},
            "competitive_moat": "N/A",
            "target_persona": {"name": "General Audience", "traits": []},
            "next_steps": []
        }
        
        for key, default in defaults.items():
            if key not in result or not result[key]:
                result[key] = default
        
        return result
