"""Monitor agent for metrics analysis and issue detection."""
import json
from .base import BaseAgent


class MonitorAgent(BaseAgent):
    """Analyzes metrics data and detects issues."""
    
    name = "monitor"
    description = "metrics monitor that analyzes company data and detects issues"
    capabilities = ["analyze_metrics", "detect_anomalies", "summarize_data"]
    
    def execute(self, context: dict) -> dict:
        """Analyze metrics and return issues found."""
        metrics_data = context.get("metrics", [])
        previous_summary = context.get("previous_summary", "")
        
        if not metrics_data and not self.llm:
            return {"issues": [], "metrics_summary": "No metrics data available"}
        
        system_prompt = """You are a metrics monitoring agent for a company.
Analyze the provided metrics data and:
1. Identify any issues, anomalies, or concerns
2. For EACH issue, explain WHY it is a problem using specific numbers and data points from the metrics
3. Create a brief summary of current metrics state
4. Flag anything that needs attention

IMPORTANT: Every issue MUST include a "reason" field that explains WHY this is flagged, citing specific data values, trends, or comparisons. Be concrete — use actual numbers from the data.

Respond with JSON:
{
  "issues": [
    {
      "type": "issue_type",
      "description": "Short description of the issue",
      "reason": "Detailed explanation of WHY this is a concern, citing specific data points. E.g. 'Revenue dropped from $52,000 on 2025-01-03 to $48,000 on 2025-01-04, a 7.7% decline in a single day. This follows a pattern of declining revenue over the last 3 days.'",
      "severity": "low|medium|high"
    }
  ],
  "metrics_summary": "Brief summary of metrics state"
}"""
        
        user_prompt = f"""Analyze these company metrics:
{json.dumps(metrics_data, indent=2)}

Previous summary: {previous_summary}

Identify issues and provide updated summary. For each issue, explain WHY it matters using specific numbers from the data above."""
        
        if self.llm and self.llm.is_available():
            return self.llm.call(system_prompt, user_prompt)
        
        # Fallback: simple rule-based analysis
        issues = []
        if isinstance(metrics_data, list):
            for row in metrics_data:
                for key, value in row.items():
                    try:
                        if float(value) < 0:
                            issues.append({
                                "type": "negative_value",
                                "description": f"{key} has negative value: {value}",
                                "severity": "medium"
                            })
                    except (ValueError, TypeError):
                        pass
        
        return {
            "issues": issues,
            "metrics_summary": f"Analyzed {len(metrics_data)} records. Found {len(issues)} potential issues."
        }
