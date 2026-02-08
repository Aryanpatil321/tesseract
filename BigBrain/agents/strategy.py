"""Strategy agent for decision making."""
import json
from .base import BaseAgent


class StrategyAgent(BaseAgent):
    """Generates strategic decisions based on issues and company context."""
    
    name = "strategy"
    description = "strategic advisor that generates decisions to address issues"
    capabilities = ["analyze_issues", "generate_decisions", "prioritize_actions"]
    
    def execute(self, context: dict) -> dict:
        """Generate decisions based on issues and company context."""
        issues = context.get("issues", [])
        company_summary = context.get("company_summary", "")
        goals = context.get("goals", [])
        metrics_summary = context.get("metrics_summary", "")
        
        if not issues:
            return {"decisions": []}
        
        system_prompt = """You are a strategic advisor for a company.
Given the current issues, company context, and goals, generate actionable decisions.
Each decision should directly address one or more issues.

Respond with JSON:
{
  "decisions": [
    {
      "id": "decision_1",
      "title": "...",
      "description": "...",
      "addresses_issues": ["issue descriptions"],
      "priority": "low|medium|high",
      "rationale": "..."
    }
  ]
}"""
        
        user_prompt = f"""Company Context:
{company_summary}

Goals: {json.dumps(goals)}

Current Metrics: {metrics_summary}

Issues to Address:
{json.dumps(issues, indent=2)}

Generate strategic decisions to address these issues."""
        
        if self.llm and self.llm.is_available():
            return self.llm.call(system_prompt, user_prompt)
        
        # Fallback: generate decision stubs
        decisions = []
        for i, issue in enumerate(issues):
            desc = issue.get("description", str(issue)) if isinstance(issue, dict) else str(issue)
            decisions.append({
                "id": f"decision_{i+1}",
                "title": f"Address: {desc[:50]}",
                "description": f"Review and resolve: {desc}",
                "addresses_issues": [desc],
                "priority": issue.get("severity", "medium") if isinstance(issue, dict) else "medium",
                "rationale": "Auto-generated decision for detected issue"
            })
        
        return {"decisions": decisions}
