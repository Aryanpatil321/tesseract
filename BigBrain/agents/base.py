"""Base agent interface."""
from abc import ABC, abstractmethod
from typing import Any


class BaseAgent(ABC):
    """Abstract base class for all agents."""
    
    name: str = "base"
    description: str = "Base agent"
    capabilities: list[str] = []
    
    def __init__(self, llm_client=None):
        self.llm = llm_client
    
    @abstractmethod
    def execute(self, context: dict) -> dict:
        """Execute agent task with given context. Returns result dict."""
        pass
    
    def get_system_prompt(self) -> str:
        """Return the system prompt for this agent."""
        return f"You are a {self.description}. Respond with valid JSON only."
    
    def __repr__(self):
        return f"<{self.__class__.__name__}: {self.name}>"
