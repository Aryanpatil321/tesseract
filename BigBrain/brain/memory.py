"""Memory system for context management."""
from typing import Any
from datetime import datetime


class Memory:
    """Manages conversation history and context for LLM calls."""
    
    def __init__(self, max_entries: int = 50):
        self.max_entries = max_entries
        self.interactions: list[dict] = []
        self.cache: dict[str, Any] = {}
    
    def add_interaction(self, agent: str, input_data: dict, output_data: dict) -> None:
        """Record an agent interaction."""
        self.interactions.append({
            "timestamp": datetime.now().isoformat(),
            "agent": agent,
            "input_summary": self._summarize(input_data),
            "output_summary": self._summarize(output_data)
        })
        if len(self.interactions) > self.max_entries:
            self.interactions = self.interactions[-self.max_entries:]
    
    def _summarize(self, data: Any) -> str:
        """Create a brief summary of data for memory."""
        if isinstance(data, dict):
            keys = list(data.keys())[:5]
            return f"dict with keys: {keys}"
        elif isinstance(data, list):
            return f"list with {len(data)} items"
        else:
            text = str(data)
            return text[:100] + "..." if len(text) > 100 else text
    
    def get_recent_context(self, n: int = 5) -> list[dict]:
        """Get the N most recent interactions."""
        return self.interactions[-n:]
    
    def set_cache(self, key: str, value: Any) -> None:
        """Cache data to avoid reloading."""
        self.cache[key] = {
            "value": value,
            "cached_at": datetime.now().isoformat()
        }
    
    def get_cache(self, key: str) -> Any:
        """Get cached data if exists."""
        if key in self.cache:
            return self.cache[key]["value"]
        return None
    
    def clear_cache(self, key: str = None) -> None:
        """Clear specific or all cache."""
        if key:
            self.cache.pop(key, None)
        else:
            self.cache = {}
    
    def get_agent_history(self, agent: str, n: int = 10) -> list[dict]:
        """Get recent history for a specific agent."""
        agent_interactions = [i for i in self.interactions if i["agent"] == agent]
        return agent_interactions[-n:]
