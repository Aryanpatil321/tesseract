"""Strategy agent for decision making and analysis modes."""
import json
from typing import Any
from datetime import datetime

from brain.llm_client import LLMClient
from tools.web_search import search_web
from storage.supabase_client import save_weekly_report


class StrategyAgent:
    """Generates strategic decisions and handles monitor/weekly/competitor modes."""
    
    name = "strategy"
    description = "strategic advisor that generates decisions and analysis"
    
    def __init__(self, llm: LLMClient):
        self.llm = llm
    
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

Respond ONLY with valid JSON:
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
        
        result = self.llm.call(system_prompt, user_prompt)
        return self._validate_decisions(result)
    
    def execute_monitor(self, context: dict) -> dict:
        """Monitor mode - analyze metrics and detect issues."""
        system_prompt = """You are a business analyst monitoring company metrics.
Analyze the current metrics and identify any issues or anomalies.

Respond ONLY with valid JSON:
{
  "metrics_summary": "Brief summary of current metrics status",
  "issues": [
    {
      "description": "Issue description",
      "severity": "low|medium|high",
      "source": "metrics"
    }
  ],
  "recommendations": ["recommendation1", "recommendation2"]
}"""
        
        metrics = context.get("metrics", [])
        previous = context.get("previous_summary", "")
        
        user_prompt = f"""Company: {context.get('company_summary', 'N/A')}
Goals: {json.dumps(context.get('goals', []))}
Previous Summary: {previous}

Current Metrics Data:
{json.dumps(metrics, indent=2)}

Analyze these metrics and identify any issues."""
        
        result = self.llm.call(system_prompt, user_prompt)
        return self._validate_monitor(result)
    

    def execute_weekly(self, context: dict) -> dict:
        """Weekly mode - generate weekly summary and recommendations with comparison."""
        
        previous_report = context.get('previous_report')
        metrics_summary = context.get('metrics_summary', 'N/A')
        
        system_prompt = """You are a strategic advisor providing a weekly summary.
Review the company's current state and provide actionable insights.
Compare current performance against the previous week's report (if available).

Respond ONLY with valid JSON:
{
  "summary": "Weekly summary overview highlighting key changes.",
  "achievements": ["achievement1", "achievement2"],
  "concerns": ["concern1", "concern2"],
  "focus_areas": ["area1", "area2"],
  "recommendations": ["recommendation1", "recommendation2"]
}"""
        
        comparison_text = ""
        if previous_report:
            comparison_text = f"""
PREVIOUS WEEK'S REPORT:
Summary: {previous_report.get('summary')}
Focus Areas: {previous_report.get('focus_areas')}
Concerns: {previous_report.get('concerns')}
"""

        user_prompt = f"""Company: {context.get('company_summary', 'N/A')}
Goals: {json.dumps(context.get('goals', []))}
Current Metrics: {metrics_summary}

{comparison_text}

Issues: {json.dumps(context.get('issues', []))}
Decisions: {json.dumps(context.get('decisions', []))}
Tasks: {json.dumps(context.get('tasks', []))}
Recent Timeline: {json.dumps(context.get('timeline', []))}

Generate a weekly summary. If a previous report exists, explicitly mention improvements or regressions."""
        
        result = self.llm.call(system_prompt, user_prompt)
        validated_result = self._validate_weekly(result)
        
        # Save to DB
        report_data = {
            "summary": validated_result.get("summary"),
            "achievements": validated_result.get("achievements"),
            "concerns": validated_result.get("concerns"),
            "focus_areas": validated_result.get("focus_areas"),
            "recommendations": validated_result.get("recommendations"),
            "metrics_snapshot": {"summary": metrics_summary} # simplified snapshot
        }
        save_weekly_report(report_data)
        
        return validated_result
    
    def execute_competitor(self, context: dict) -> dict:
        """Competitor mode - analyze competition using web search with domain context."""
        competitor = context.get('competitor', 'General market')
        industry = context.get('industry', 'N/A')
        question = context.get('question', '')
        company_summary = context.get('company_summary', '')
        
        # 1. Determine Search Queries - Focused on India
        queries = []
        base_query = f"{competitor} {industry} India"
        
        if question:
            # User asked a specific question
            queries.append(f"{competitor} {question} {industry} India market")
            queries.append(f"{competitor} latest news India {industry}")
        else:
            # General analysis
            queries.append(f"{base_query} market share strategy India analysis {datetime.now().year}")
            queries.append(f"{competitor} vs competitors India {industry}") 
            queries.append(f"{competitor} recent news India announcements")

        # 2. Perform Web Searches (deduplicate results)
        search_results_text = ""
        seen_urls = set()
        
        for query in queries[:2]: # Limit to 2 searches to save time/tokens via tools
            try:
                raw_results = search_web(query, max_results=4)
                # Simple deduplication if possible, but for now just appending with a separator
                if raw_results and "No results found" not in raw_results:
                    search_results_text += f"\n--- Search: {query} ---\n{raw_results}\n"
            except Exception as e:
                print(f"Search failed for {query}: {e}")

        if not search_results_text:
            search_results_text = "No specific recent data found online for the Indian market."

        # 3. LLM Analysis - Indian Context
        system_prompt = """You are a senior business strategist and competitive intelligence expert specializing in the INDIAN MARKET.
Your goal is to provide a detailed, actionable business analysis of a competitor within the Indian economic ecosystem, tailored specifically to the user's company context.
Don't just list facts—analyze the *implications* for the user's business in India.

You MUST respond with valid JSON:
{
  "analysis": "Executive summary of the competitive landscape in India and direct answer to the user's question.",
  "competitor_overview": "Current standing in Indian market, recent major moves, and financial health.",
  "strengths": ["Key strength in India 1", "Key strength 2"],
  "weaknesses": ["Key weakness in India 1 (and how we can exploit it)", "Key weakness 2"],
  "opportunities": ["Indian Market opportunity 1", "Market opportunity 2"],
  "threats": ["Strategic threat in India 1", "Strategic threat 2"],
  "recommendations": [
    {
      "title": "Strategic Move (India Focus)",
      "description": "High-level strategy to counter them or capture Indian market share.",
      "priority": "High"
    }
  ]
}"""
        
        user_prompt = f"""Our Company Context (INTERNAL DATA):
{company_summary}

Target Competitor: {competitor}
User's Specific Question: {question if question else "Deep strategic analysis"}

Real-time Search Results (EXTERNAL DATA):
{search_results_text}

Perform a deep "Business Perspective" analysis:
1. Synthesize the external search data with our internal context.
2. If they launched a feature, how does it compare to ours?
3. If they are expanding, is it into our territory?
4. Provide concrete, actionable recommendations."""
        
        result = self.llm.call(system_prompt, user_prompt)
        return self._validate_competitor(result)
    
    def _validate_decisions(self, result: dict) -> dict:
        """Ensure decisions response has required fields."""
        if "decisions" not in result:
            result["decisions"] = []
        return result
    
    def _validate_monitor(self, result: dict) -> dict:
        """Ensure monitor response has required fields."""
        defaults = {
            "metrics_summary": "",
            "issues": [],
            "recommendations": []
        }
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        return result
    
    def _validate_weekly(self, result: dict) -> dict:
        """Ensure weekly response has required fields."""
        defaults = {
            "summary": "",
            "achievements": [],
            "concerns": [],
            "focus_areas": [],
            "recommendations": []
        }
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        return result
    
    def _validate_competitor(self, result: dict) -> dict:
        """Ensure competitor response has required fields."""
        defaults = {
            "analysis": "",
            "competitor_overview": "",
            "strengths": [],
            "weaknesses": [],
            "opportunities": [],
            "threats": [],
            "recommendations": []
        }
        for key, default in defaults.items():
            if key not in result:
                result[key] = default
        
        # Ensure recommendations are list of dicts or strings
        recs = result.get("recommendations", [])
        if recs and isinstance(recs[0], str):
            # Convert old string format to new object format
            result["recommendations"] = [{"title": "Recommendation", "description": r, "priority": "Medium"} for r in recs]
            
        return result
