# Makefile for CampusPilot AI Development Automation

.PHONY: install run playground test clean frontend-install frontend-run docker-build docker-run

# Default target
all: install

# Install both backend and frontend dependencies
install:
	@echo "Installing python backend dependencies with uv..."
	uv sync
	@echo "Installing frontend dependencies..."
	cd frontend && npm install

# Run the FastAPI production server locally
run:
	@echo "Starting FastAPI local server on http://localhost:8000..."
	uv run uvicorn campus_pilot_ai.fast_api_app:app --host 127.0.0.1 --port 8000 --reload

# Start the ADK Web Playground
# Note: On Windows, use the explicit terminal command to prevent wildcard origins expansion crash
playground:
	@echo "Starting ADK playground UI on http://localhost:18081..."
	uv run adk web campus_pilot_ai --host 127.0.0.1 --port 18081 --reload_agents

# Run all tests
test:
	@echo "Running tests..."
	uv run pytest

# Clean build and cache files
clean:
	@echo "Cleaning caches and built artifacts..."
	rm -rf .venv/ .pytest_cache/ .ruff_cache/ .adk/ build/ dist/
	find . -type d -name "__pycache__" -exec rm -rf {} +

# Setup frontend dependencies only
frontend-install:
	cd frontend && npm install

# Start Vite React frontend development server
frontend-run:
	cd frontend && npm run dev

# Docker operations
docker-build:
	docker build -t campus-pilot-ai .

docker-run:
	docker run --env-file .env -p 8000:8000 campus-pilot-ai
