# CampusPilot AI Config Variables File
# This file sets up agent defaults and loads secrets from local environment files.

import os
from dataclasses import dataclass
from dotenv import load_dotenv

# Load local environment configuration keys (.env)
load_dotenv()

# Force Google ADK to use Google AI Studio endpoint (without requiring gcloud CLI authentication)
os.environ.setdefault("GOOGLE_GENAI_USE_VERTEXAI", "False")

@dataclass
class AgentConfig:
    """System properties for CampusPilot AI backend services."""
    # Runs the specified model. Use gemini-2.5-flash-lite for limited free tiers.
    model: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    mcp_server_port: int = 8090
    max_iterations: int = 3
    pii_redaction_enabled: bool = True
    injection_detection_enabled: bool = True

# Instantiate global config
config = AgentConfig()
