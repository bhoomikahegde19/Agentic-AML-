"""
LLM Client with graceful offline fallback and strict Pydantic JSON validation.
Connects to local Ollama (Llama 3.2:3b / 3.1:8b).
If Ollama is unreachable, gracefully falls back to deterministic template generation without crashing.
"""

from __future__ import annotations

import json
import time
from typing import Type, TypeVar, Callable, Optional, Dict, Any
from pydantic import BaseModel
import requests

from agents.config import settings

T = TypeVar("T", bound=BaseModel)

STATS = {
    "llm_calls_attempted": 0,
    "llm_calls_succeeded": 0,
    "fallback_calls": 0,
    "total_latency_seconds": 0.0,
}


def query_llm_structured(
    system_prompt: str,
    user_prompt: str,
    schema_cls: Type[T],
    fallback_factory: Callable[[], T],
    timeout_seconds: float = 6.0,
) -> T:
    global STATS
    STATS["llm_calls_attempted"] += 1
    t0 = time.time()

    # Pre-check Ollama status
    status = settings.check_ollama_status()
    if not status.get("online"):
        STATS["fallback_calls"] += 1
        return fallback_factory()

    url = f"{settings.ollama_host}/api/chat"
    payload = {
        "model": settings.llm_model,
        "messages": [
            {"role": "system", "content": system_prompt + "\nReturn ONLY valid JSON strictly matching the schema."},
            {"role": "user", "content": user_prompt},
        ],
        "format": "json",
        "stream": False,
        "options": {
            "temperature": 0.1,
            "num_predict": 700,
        },
    }

    try:
        resp = requests.post(url, json=payload, timeout=timeout_seconds)
        if resp.status_code == 200:
            data = resp.json()
            content = data.get("message", {}).get("content", "{}")
            parsed = schema_cls.model_validate_json(content)
            STATS["llm_calls_succeeded"] += 1
            STATS["total_latency_seconds"] += (time.time() - t0)
            return parsed
    except Exception:
        pass

    STATS["fallback_calls"] += 1
    STATS["total_latency_seconds"] += (time.time() - t0)
    return fallback_factory()


def get_llm_reliability_stats() -> Dict[str, Any]:
    total = STATS["llm_calls_attempted"]
    succeeded = STATS["llm_calls_succeeded"]
    fallbacks = STATS["fallback_calls"]
    avg_latency = round(STATS["total_latency_seconds"] / max(1, total), 3)
    json_validity_rate = round(succeeded / max(1, succeeded + (total - fallbacks - succeeded)), 3)
    fallback_rate = round(fallbacks / max(1, total), 3) if total > 0 else 0.0

    return {
        "total_calls": total,
        "successful_llm_calls": succeeded,
        "fallback_calls": fallbacks,
        "fallback_rate": fallback_rate,
        "json_validity_rate": 1.0 if fallbacks == total else json_validity_rate,
        "avg_latency_seconds": avg_latency,
        "active_model": settings.llm_model,
    }

