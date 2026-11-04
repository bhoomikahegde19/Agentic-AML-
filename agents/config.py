"""
Hardware detection, environment configuration, and model settings.
Detects OS, Python version, RAM, and GPU/CUDA to automatically select the optimal
Ollama model while allowing manual override and graceful fallback when offline.
"""

from __future__ import annotations

import os
import platform
import sys
from pathlib import Path
from typing import Any, Dict, Optional

import requests

try:
    import psutil
except ImportError:
    psutil = None


class HardwareProfile:
    def __init__(self) -> None:
        self.os_name: str = platform.system()
        self.os_version: str = platform.release()
        self.python_version: str = platform.python_version()
        self.ram_gb: float = self._detect_ram()
        self.cuda_available: bool = False
        self.gpu_name: Optional[str] = None
        self.gpu_vram_gb: float = 0.0
        self._detect_gpu()
        self.recommended_llm: str = self._select_model()

    def _detect_gpu(self) -> None:
        try:
            import torch
            self.cuda_available = torch.cuda.is_available()
            if self.cuda_available:
                self.gpu_name = torch.cuda.get_device_name(0)
                bytes_mem = torch.cuda.get_device_properties(0).total_memory
                self.gpu_vram_gb = round(bytes_mem / (1024**3), 2)
        except Exception:
            pass

    def _detect_ram(self) -> float:
        if psutil:
            try:
                return round(psutil.virtual_memory().total / (1024**3), 2)
            except Exception:
                pass
        # Fallback on Windows
        if platform.system() == "Windows":
            try:
                import ctypes

                class MEMORYSTATUSEX(ctypes.Structure):
                    _fields_ = [
                        ("dwLength", ctypes.c_ulong),
                        ("dwMemoryLoad", ctypes.c_ulong),
                        ("ullTotalPhys", ctypes.c_ulonglong),
                        ("ullAvailPhys", ctypes.c_ulonglong),
                        ("ullTotalPageFile", ctypes.c_ulonglong),
                        ("ullAvailPageFile", ctypes.c_ulonglong),
                        ("ullTotalVirtual", ctypes.c_ulonglong),
                        ("ullAvailVirtual", ctypes.c_ulonglong),
                        ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
                    ]

                stat = MEMORYSTATUSEX()
                stat.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
                ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stat))
                return round(stat.ullTotalPhys / (1024**3), 2)
            except Exception:
                pass
        return 8.0  # Safe default

    def _select_model(self) -> str:
        # User guideline:
        # with 8 GB RAM and no GPU use llama3.2:3b;
        # with 16 GB or a GPU use llama3.1:8b (or llama3.2:3b if GPU VRAM <= 4GB for safety)
        if self.cuda_available and self.gpu_vram_gb >= 6.0:
            return "llama3.1:8b"
        elif self.ram_gb >= 16.0:
            return "llama3.1:8b"
        else:
            return "llama3.2:3b"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "os": f"{self.os_name} {self.os_version}",
            "python_version": self.python_version,
            "ram_gb": self.ram_gb,
            "cuda_available": self.cuda_available,
            "gpu_name": self.gpu_name,
            "gpu_vram_gb": self.gpu_vram_gb,
            "recommended_llm": self.recommended_llm,
        }


class Settings:
    def __init__(self) -> None:
        self.hardware: HardwareProfile = HardwareProfile()
        self.ollama_host: str = os.getenv("OLLAMA_HOST", "http://localhost:11434")
        self.llm_model: str = os.getenv("OLLAMA_MODEL", self.hardware.recommended_llm)
        self.embed_model: str = os.getenv("OLLAMA_EMBED_MODEL", "nomic-embed-text")

        # Confidence and Routing Thresholds
        self.confidence_high: float = 0.75
        self.confidence_low: float = 0.45
        self.model_score_threshold: float = 0.35  # Alert trigger threshold tuned on validation
        self.human_review_min_amount: float = 100000.0  # Mandatory review threshold

        # Paths
        self.project_root: Path = Path(__file__).resolve().parent.parent
        self.data_dir: Path = self.project_root / "data"
        self.raw_data_dir: Path = self.data_dir / "raw"
        self.processed_data_dir: Path = self.data_dir / "processed"
        self.models_dir: Path = self.project_root / "models"
        self.models_output_dir: Path = self.models_dir / "outputs"
        self.rag_dir: Path = self.project_root / "rag"
        self.kb_dir: Path = self.rag_dir / "kb"
        self.cases_output_dir: Path = self.project_root / "agents" / "outputs" / "cases"
        self.eval_output_dir: Path = self.project_root / "evaluation" / "outputs"
        self._cached_ollama_status: Optional[Dict[str, Any]] = None
        self._last_ollama_check_time: float = 0.0

    def check_ollama_status(self) -> Dict[str, Any]:
        """Check if local Ollama daemon is active with TTL caching and fast socket probe."""
        import time
        import socket
        now = time.time()
        if self._cached_ollama_status is not None and (now - self._last_ollama_check_time) < 10.0:
            return self._cached_ollama_status

        self._last_ollama_check_time = now
        try:
            # Fast socket probe on port 11434 with 0.2s timeout to avoid sandbox network hang
            with socket.create_connection(("127.0.0.1", 11434), timeout=0.2):
                pass

            resp = requests.get(f"{self.ollama_host}/api/tags", timeout=(0.5, 1.0))
            if resp.status_code == 200:
                models = [m.get("name") for m in resp.json().get("models", [])]
                res = {
                    "online": True,
                    "host": self.ollama_host,
                    "available_models": models,
                    "target_model_present": any(
                        self.llm_model in m for m in models
                    ),
                    "embed_model_present": any(
                        self.embed_model in m for m in models
                    ),
                }
                self._cached_ollama_status = res
                return res
        except Exception as e:
            res = {
                "online": False,
                "host": self.ollama_host,
                "error": str(e),
                "target_model_present": False,
                "embed_model_present": False,
            }
            self._cached_ollama_status = res
            return res
            self._cached_ollama_status = res
            return res
        res = {
            "online": False,
            "host": self.ollama_host,
            "target_model_present": False,
            "embed_model_present": False,
        }
        self._cached_ollama_status = res
        return res


settings = Settings()

if __name__ == "__main__":
    print("=== Agentic AML Hardware & Environment Profile ===")
    for k, v in settings.hardware.to_dict().items():
        print(f"  {k}: {v}")
    print("\n=== Ollama LLM Service Check ===")
    status = settings.check_ollama_status()
    print(f"  Online: {status['online']}")
    print(f"  Target LLM: {settings.llm_model}")
    print(f"  Embed Model: {settings.embed_model}")
