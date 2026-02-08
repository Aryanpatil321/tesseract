"""Mode router - routes requests to appropriate handlers."""
from typing import Any

from .context_builder import (
    build_ideation_context,
    build_strategy_context,
    build_simulation_context,
    build_guidance_context,
    build_competitor_context,
    build_task_context,
    build_task_context,
    build_monitor_context,
    build_sales_context
)
from .llm_client import LLMClient


def handle_mode(mode: str, input_data: dict, state: dict) -> dict:
    """
    Route mode request to appropriate handler.
    
    Args:
        mode: Mode name (ideation, monitor, weekly, task, simulation, guidance, competitor)
        input_data: Input data from API request
        state: Current company state
        
    Returns:
        Structured response from agent
    """
    llm = LLMClient()
    
    if mode == "ideation":
        return run_ideation_mode(llm, state, input_data)
    elif mode == "monitor":
        return run_monitor_mode(llm, state)
    elif mode == "weekly":
        return run_weekly_mode(llm, state)
    elif mode == "task":
        return run_task_mode(llm, state, input_data)
    elif mode == "simulation":
        return run_simulation_mode(llm, state, input_data)
    elif mode == "guidance":
        return run_guidance_mode(llm, state, input_data)
    elif mode == "competitor":
        return run_competitor_mode(llm, state, input_data)
    elif mode == "sales":
        return run_sales_mode(llm, state, input_data)
    else:
        return {"error": f"Unknown mode: {mode}"}


def run_ideation_mode(llm: LLMClient, state: dict, input_data: dict) -> dict:
    """Run ideation mode for evaluating business ideas."""
    from agents import IdeationAgent
    context = build_ideation_context(state, input_data)
    agent = IdeationAgent(llm)
    return agent.execute(context)


def run_monitor_mode(llm: LLMClient, state: dict) -> dict:
    """Run monitor mode for analyzing current state."""
    from agents import StrategyAgent
    context = build_monitor_context(state)
    agent = StrategyAgent(llm)
    return agent.execute_monitor(context)


def run_weekly_mode(llm: LLMClient, state: dict) -> dict:
    """Run weekly mode for summary and recommendations."""
    from agents import StrategyAgent
    context = build_strategy_context(state)
    agent = StrategyAgent(llm)
    return agent.execute_weekly(context)


def run_task_mode(llm: LLMClient, state: dict, input_data: dict) -> dict:
    """Run task mode to generate tasks from decisions."""
    from agents import TaskAgent
    context = build_task_context(state, input_data)
    agent = TaskAgent(llm)
    return agent.execute(context)


def run_simulation_mode(llm: LLMClient, state: dict, input_data: dict) -> dict:
    """Run simulation mode to simulate scenarios."""
    from agents import SimulationAgent
    context = build_simulation_context(state, input_data)
    agent = SimulationAgent(llm)
    return agent.execute(context)


def run_guidance_mode(llm: LLMClient, state: dict, input_data: dict) -> dict:
    """Run guidance mode for strategic advice."""
    from agents import GuidanceAgent
    context = build_guidance_context(state, input_data)
    agent = GuidanceAgent(llm)
    return agent.execute(context)


def run_competitor_mode(llm: LLMClient, state: dict, input_data: dict) -> dict:
    """Run competitor mode for competitive analysis."""
    from agents import StrategyAgent
    context = build_competitor_context(state, input_data)
    agent = StrategyAgent(llm)
    agent = StrategyAgent(llm)
    return agent.execute_competitor(context)


def run_sales_mode(llm: LLMClient, state: dict, input_data: dict) -> dict:
    """Run sales mode for revenue strategy."""
    from agents.sales_agent import SalesAgent
    context = build_sales_context(state, input_data)
    agent = SalesAgent(llm)
    return agent.execute(context)

