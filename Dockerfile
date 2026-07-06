# Dockerfile for CampusPilot AI production deployment

# Use official lightweight Python image
FROM python:3.11-slim

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=8000

# Set working directory inside the container
WORKDIR /app

# Install system dependencies and uv
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && curl -LsSf https://astral.sh/uv/install.sh | sh

# Add uv to PATH
ENV PATH="/root/.local/bin:$PATH"

# Copy pyproject.toml to install dependencies first
COPY pyproject.toml ./

# Install python dependencies using uv (without installing the project itself first)
RUN uv pip install --system -r pyproject.toml

# Copy the source package into the working directory
COPY campus_pilot_ai/ ./campus_pilot_ai/

# Expose port
EXPOSE 8000

# Command to run the FastAPI app
CMD ["uvicorn", "campus_pilot_ai.fast_api_app:app", "--host", "0.0.0.0", "--port", "8000"]
