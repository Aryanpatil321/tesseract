"""LLM client for Groq API with Llama-3."""
import json
import time
from typing import Any

try:
    from groq import Groq
    GROQ_AVAILABLE = True
except ImportError:
    GROQ_AVAILABLE = False
    Groq = None

import config


class LLMClient:
    """Wrapper for Groq API calls with retry logic."""
    
    MAX_RETRIES = 3
    
    def __init__(self):
        self.model = config.LLM_MODEL
        self.client = None
        if GROQ_AVAILABLE and config.GROQ_API_KEY:
            self.client = Groq(api_key=config.GROQ_API_KEY)
    
    def is_available(self) -> bool:
        """Check if LLM client is properly configured."""
        return self.client is not None
    
    def call(self, system_prompt: str, user_prompt: str, expect_json: bool = True) -> dict | str:
        """Call LLM with prompts and return response."""
        if not self.is_available():
            print("[LLM] Not available - returning mock response")
            return self._mock_response(system_prompt, user_prompt)
        
        for attempt in range(self.MAX_RETRIES):
            try:
                messages = [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ]
                
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=0.3,
                    max_tokens=2000
                )
                
                content = response.choices[0].message.content
                
                if expect_json:
                    result = self._parse_json(content)
                    if "raw_response" not in result:
                        return result
                    # If parsing failed and we have retries left, try again
                    if attempt < self.MAX_RETRIES - 1:
                        print(f"[LLM] JSON parse failed, retry {attempt + 1}/{self.MAX_RETRIES}")
                        # Add instruction to return valid JSON
                        messages.append({"role": "assistant", "content": content})
                        messages.append({"role": "user", "content": "Please respond with valid JSON only. No markdown, no explanation, just the JSON object."})
                        continue
                    return result
                return content
                
            except Exception as e:
                print(f"[LLM] Error (attempt {attempt + 1}): {e}")
                if attempt == self.MAX_RETRIES - 1:
                    return {"error": str(e)}
                time.sleep(1)
        
        return {"error": "Max retries exceeded"}

    def transcribe_audio(self, file_path: str) -> str:
        """Transcribe audio file using Groq Whisper."""
        if not self.is_available():
            return "Transcription unavailable: Groq client not configured."
            
        try:
            with open(file_path, "rb") as file:
                transcription = self.client.audio.transcriptions.create(
                    file=(file_path, file.read()),
                    model="distil-whisper-large-v3-en",
                    response_format="text"
                )
                return transcription
        except Exception as e:
            print(f"[LLM] Transcription failed: {e}")
            return f"Error transcribing audio: {str(e)}"
    
    def _parse_json(self, content: str) -> dict:
        """Safely parse JSON from LLM response with fallback strategies."""
        # Clean content
        content = content.strip()
        
        # Try direct parse
        try:
            return json.loads(content)
        except json.JSONDecodeError:
            pass
        
        # Try to extract JSON from markdown code block
        if "```json" in content:
            start = content.find("```json") + 7
            end = content.find("```", start)
            if end > start:
                try:
                    return json.loads(content[start:end].strip())
                except json.JSONDecodeError:
                    pass
        
        if "```" in content:
            start = content.find("```") + 3
            end = content.find("```", start)
            if end > start:
                try:
                    return json.loads(content[start:end].strip())
                except json.JSONDecodeError:
                    pass
        
        # Try to find JSON object in content
        brace_start = content.find("{")
        brace_end = content.rfind("}")
        if brace_start >= 0 and brace_end > brace_start:
            try:
                return json.loads(content[brace_start:brace_end + 1])
            except json.JSONDecodeError:
                pass
        
        # Return as text if can't parse
        return {"raw_response": content}
    
    def _mock_response(self, system_prompt: str, user_prompt: str) -> dict:
        """Return mock response when LLM is not available."""
        if "ideation" in system_prompt.lower() or "idea" in user_prompt.lower():
            return {
                "feasibility": "High - The idea shows strong potential",
                "risks": ["Market competition", "Initial funding requirements"],
                "cost_estimate": "$50,000 - $100,000",
                "timeline": "6-12 months",
                "recommendations": ["Start with MVP", "Focus on core features first"]
            }
        elif "simulation" in system_prompt.lower() or "scenario" in user_prompt.lower():
            return {
                "expected_outcome": "Moderate positive impact expected",
                "risks": ["Market reaction uncertainty"],
                "impact": "Medium",
                "confidence": "70%"
            }
        elif "guidance" in system_prompt.lower() or "advice" in system_prompt.lower():
            return {
                "advice": "Based on your current state, focus on stabilizing operations first.",
                "reasoning": "Your metrics suggest room for optimization before expansion.",
                "next_steps": ["Review current processes", "Identify bottlenecks", "Set clear KPIs"]
            }
        elif "monitor" in system_prompt.lower() or "metrics" in system_prompt.lower():
            return {
                "issues": [],
                "metrics_summary": "Mock metrics analysis - all systems normal"
            }
        elif "strategy" in system_prompt.lower() or "decision" in system_prompt.lower():
            return {"decisions": []}
        elif "task" in system_prompt.lower():
            return {"tasks": []}
        elif "competitor" in system_prompt.lower():
            return {
                "analysis": "Competitor landscape is moderately competitive",
                "strengths": ["Strong market position"],
                "weaknesses": ["Limited innovation"],
                "opportunities": ["Underserved market segments"]
            }
        return {"response": "Mock LLM response - configure GROQ_API_KEY"}


def call_llm(system_prompt: str, user_prompt: str, expect_json: bool = True) -> dict | str:
    """Convenience function for LLM calls."""
    client = LLMClient()
    return client.call(system_prompt, user_prompt, expect_json)
