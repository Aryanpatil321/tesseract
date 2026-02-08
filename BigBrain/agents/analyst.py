"""Analyst agent for data analysis."""
import json
from .base import BaseAgent


class AnalystAgent(BaseAgent):
    """Analyzes structured data and generates reports."""
    
    name = "analyst"
    description = "data analyst that analyzes structured data and generates reports"
    capabilities = ["analyze_data", "generate_reports", "identify_trends"]
    
    def execute(self, context: dict) -> dict:
        """Analyze data and generate insights."""
        data = context.get("data", [])
        analysis_type = context.get("analysis_type", "general")
        
        if not data:
            return {"analysis": "", "trends": [], "recommendations": []}
        
        system_prompt = """You are a data analyst.
Analyze the provided data and generate insights.

Respond with JSON:
{
  "analysis": "Detailed analysis text",
  "trends": [{"name": "...", "direction": "up|down|stable", "significance": "..."}],
  "recommendations": ["Recommendation 1", "Recommendation 2"]
}"""
        
        user_prompt = f"""Analysis type: {analysis_type}

Data:
{json.dumps(data[:50], indent=2)}

Analyze this data and provide insights."""
        
        if self.llm and self.llm.is_available():
            return self.llm.call(system_prompt, user_prompt)
        
        # Fallback: basic stats
        return {
            "analysis": f"Analyzed {len(data)} records",
            "trends": [],
            "recommendations": ["Configure LLM for detailed analysis"]
        }
