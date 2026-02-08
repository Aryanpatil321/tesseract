"""Researcher agent for information synthesis."""
import json
from .base import BaseAgent


class ResearcherAgent(BaseAgent):
    """Synthesizes information from documents and data."""
    
    name = "researcher"
    description = "research analyst that synthesizes information from documents"
    capabilities = ["analyze_documents", "extract_insights", "summarize"]
    
    def execute(self, context: dict) -> dict:
        """Analyze documents and extract insights."""
        documents = context.get("documents", [])
        query = context.get("query", "Summarize the key information")
        
        if not documents:
            return {"insights": [], "summary": "No documents provided"}
        
        system_prompt = """You are a research analyst.
Analyze the provided documents and extract key insights.

Respond with JSON:
{
  "insights": [{"topic": "...", "finding": "...", "relevance": "high|medium|low"}],
  "summary": "Overall summary of findings"
}"""
        
        # Combine documents into text
        doc_text = ""
        for doc in documents:
            if isinstance(doc, dict):
                doc_text += f"\n--- Document: {doc.get('name', 'Unknown')} ---\n"
                doc_text += doc.get("content", str(doc))
            else:
                doc_text += f"\n{doc}\n"
        
        user_prompt = f"""Query: {query}

Documents:
{doc_text[:8000]}

Extract key insights and provide a summary."""
        
        if self.llm and self.llm.is_available():
            return self.llm.call(system_prompt, user_prompt)
        
        # Fallback
        return {
            "insights": [{"topic": "General", "finding": f"Processed {len(documents)} documents", "relevance": "medium"}],
            "summary": f"Analyzed {len(documents)} documents. Configure LLM for detailed analysis."
        }
