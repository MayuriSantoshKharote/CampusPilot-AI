# CampusPilot AI 🎓✈️

An AI-powered co-pilot dashboard for college students to study more effectively, prepare for internships, optimize weekly study schedules, and build custom quizzes. Built using the official **Google Agent Development Kit (ADK v2)** and **Gemini 2.5 Flash**.

---

## 📌 Architecture Outline

```
               [ Student Input ]
                       │
             (Security Checkpoint)
             - PII scrubbing
             - Prompt injection check
                       │
              [Orchestrator Agent]
             /         │          \
            /          │           \
    [Study Buddy] [Career Coach] [Study Planner]
           │           │            │
      (MCP Tools)  (MCP Tools)  (HITL Approval)
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Python 3.11 or higher
- Node.js (v18+) and npm
- [uv](https://github.com/astral-sh/uv) (Astral package manager)

### 2. Installation
Clone the repository and run the installer:
```bash
# Navigate to the project root
cd campus-pilot-ai

# Copy and setup variables
cp .env.example .env

# Install backend and frontend dependencies
make install
```
*Note: Make sure to paste your Gemini API key inside `.env` before running.*

### 3. Run the Application

#### Option A: Running the ADK Agent Playground
To interact and test individual agents in the ADK sandbox UI (available at http://localhost:18081):
- **Windows (PowerShell)**:
  ```powershell
  uv run adk web campus_pilot_ai --host 127.0.0.1 --port 18081 --reload_agents
  ```
- **macOS / Linux**:
  ```bash
  make playground
  ```

#### Option B: Running the FastAPI Production Backend
Exposes endpoints on port 8000:
```bash
make run
```

#### Option C: Running the React Frontend Dashboard
Exposes frontend GUI on port 5173:
```bash
make frontend-run
```

---

## 📂 Project Organization

- `campus_pilot_ai/` - Core Python backend module holding workflows, configuration, telemetry, parser engines, and custom model tools.
- `frontend/` - Vite + React web portal built with flexible Vanilla CSS variables.
- `tests/` - Unit tests and scoring evaluations.
- `assets/` - Submission graphics and visual files.

---

## ❓ Troubleshooting & FAQs
- *Rate Limits*: Switch the environment variable `GEMINI_MODEL` to `gemini-2.5-flash-lite` for lower quota consumption.
- *Windows File Lock*: If agents do not pick up updates, terminate and restart the web runner process manually using:
  `Get-Process -Id (Get-NetTCPConnection -LocalPort 18081, 8090 -ErrorAction SilentlyContinue).OwningProcess | Stop-Process -Force`
