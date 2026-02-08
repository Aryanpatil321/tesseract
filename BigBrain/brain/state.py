"""State manager for JSON persistence."""
import json
import os
from datetime import datetime
from typing import Any
from pathlib import Path

import config


DEFAULT_STATE = {
    "company_summary": "",
    "goals": [],
    "metrics_summary": "",
    "issues": [],
    "decisions": [],
    "tasks": [],
    "timeline": [],
    "last_run": None
}


class StateManager:
    """Manages persistent state in JSON file."""
    
    def __init__(self, path: str):
        self.path = Path(path)
        self._ensure_storage_exists()
    
    def _ensure_storage_exists(self):
        """Create storage directory and file if needed."""
        self.path.parent.mkdir(parents=True, exist_ok=True)
        if not self.path.exists():
            self._save(DEFAULT_STATE.copy())
    
    def load(self) -> dict:
        """Load state from JSON file."""
        try:
            with open(self.path, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            return DEFAULT_STATE.copy()
    
    def _save(self, state: dict) -> None:
        """Internal save without updating last_run."""
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(state, f, indent=2, ensure_ascii=False)
    
    def save(self, state: dict) -> None:
        """Save state to JSON file with timestamp."""
        state["last_run"] = datetime.now().isoformat()
        self._save(state)
    
    def update(self, updates: dict) -> dict:
        """Load, merge updates, save, and return new state."""
        state = self.load()
        for key, value in updates.items():
            if key in state:
                if isinstance(state[key], list) and isinstance(value, list):
                    state[key].extend(value)
                else:
                    state[key] = value
        self.save(state)
        return state
    
    def append_timeline(self, event: dict) -> None:
        """Append an event to the timeline."""
        state = self.load()
        event["time"] = datetime.now().isoformat()
        state["timeline"].append(event)
        self.save(state)
    
    def get(self, key: str, default: Any = None) -> Any:
        """Get a specific key from state."""
        state = self.load()
        return state.get(key, default)


# Global state manager instance
_state_manager = None


def _get_manager() -> StateManager:
    """Get or create the global state manager."""
    global _state_manager
    if _state_manager is None:
        _state_manager = StateManager(config.STORAGE_PATH)
    return _state_manager


def load_state() -> dict:
    """Convenience function to load state."""
    return _get_manager().load()


def save_state(state: dict) -> None:
    """Convenience function to save state."""
    _get_manager().save(state)


def append_timeline(event: dict) -> None:
    """Convenience function to append to timeline."""
    _get_manager().append_timeline(event)
