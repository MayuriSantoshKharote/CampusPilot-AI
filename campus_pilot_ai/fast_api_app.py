# CampusPilot AI FastAPI Gateway
# Exposes API routing, CORS headers, and processes chat requests via the ADK workflow.

import os
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google.genai import types
from google.genai.errors import APIError, ServerError
from google.adk.apps import App
from google.adk.runners import InMemoryRunner

# Import our compiled workflow
from campus_pilot_ai.agent import workflow
from campus_pilot_ai.app_utils.telemetry import logger

app = FastAPI(
    title="CampusPilot AI API Gateway",
    description="FastAPI gateway exposing the ADK Multi-Agent workflow endpoint",
    version="0.1.0"
)

# Enable CORS for local cross-origin development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the ADK App container and InMemoryRunner
adk_app = App(name="campus_pilot_app", root_agent=workflow)
runner = InMemoryRunner(app=adk_app)

@app.get("/api/health")
async def health_check():
    """Simple health endpoint to verify backend connection without calling Gemini API."""
    return {"status": "ok"}

async def run_workflow_with_retry(
    runner, session_id, new_msg, max_retries=3, initial_delay=1.0, backoff_factor=2.0
) -> dict | None:
    """Runs the workflow runner with exponential backoff on transient 429 and 503 errors."""
    delay = initial_delay
    for attempt in range(1, max_retries + 1):
        try:
            final_output = None
            async for event in runner.run_async(
                user_id="student_user",
                session_id=session_id,
                new_message=new_msg
            ):
                if event.output is not None:
                    final_output = event.output
            return final_output
        except (APIError, ServerError) as e:
            status_code = getattr(e, "code", getattr(e, "status_code", None))
            error_msg = str(e)
            
            # Check if this is a transient rate limit or service unavailable error
            is_transient = (
                status_code in (429, 503) or
                "503" in error_msg or
                "429" in error_msg or
                "experiencing high demand" in error_msg.lower() or
                "quota" in error_msg.lower()
            )
            
            if is_transient and attempt < max_retries:
                logger.warning(
                    f"Gemini API returned status {status_code} ({error_msg}). "
                    f"Attempt {attempt}/{max_retries} failed. Retrying in {delay:.2f}s..."
                )
                await asyncio.sleep(delay)
                delay *= backoff_factor
            else:
                raise e
        except Exception as e:
            raise e

class ChatRequest(BaseModel):
    """Pydantic model representing the input payload for the /chat endpoint."""
    message: str
    session_id: str | None = None

class ChatResponse(BaseModel):
    """Pydantic model representing the response payload for the /chat endpoint."""
    response: str
    agent_used: str
    session_id: str

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """Processes student query using the ADK v2 Workflow graph.
    
    The orchestrator agent classifies the query and routes it to the correct specialist.
    """
    # Ensure Google API key is set before running
    if not os.getenv("GOOGLE_API_KEY") or os.getenv("GOOGLE_API_KEY") == "<paste_your_key_here>":
        raise HTTPException(
            status_code=500,
            detail="GOOGLE_API_KEY environment variable is not configured. Please set your key in the .env file."
        )

    try:
        # Retrieve or create session based on request session_id for persistence/memory
        session = None
        if request.session_id:
            try:
                session = await runner.session_service.get_session(
                    app_name="campus_pilot_app",
                    user_id="student_user",
                    session_id=request.session_id
                )
            except Exception:
                session = None

        if session is None:
            session = await runner.session_service.create_session(
                app_name="campus_pilot_app",
                user_id="student_user",
                session_id=request.session_id if request.session_id else None
            )

        # Wrap input prompt in types.Content
        new_msg = types.Content(
            role="user",
            parts=[types.Part.from_text(text=request.message)]
        )

        # Execute the workflow runner with retries
        final_output = await run_workflow_with_retry(runner, session.id, new_msg)

        if final_output and isinstance(final_output, dict):
            return ChatResponse(
                response=final_output.get("response", ""),
                agent_used=final_output.get("agent_used", "unknown"),
                session_id=session.id
            )
        
        # Fallback if no output event is received
        return ChatResponse(
            response="Could not compile a response from the agent workflow.",
            agent_used="orchestrator",
            session_id=session.id
        )

    except (APIError, ServerError) as e:
        status_code = getattr(e, "code", getattr(e, "status_code", None))
        error_msg = str(e)
        logger.error(f"Gemini API error occurred: {error_msg}")
        
        if status_code == 503 or "503" in error_msg or "experiencing high demand" in error_msg.lower():
            detail_msg = (
                "The Gemini AI service is currently experiencing high demand. "
                "Please wait a moment and try sending your message again."
            )
            raise HTTPException(status_code=503, detail=detail_msg)
        elif status_code == 429 or "429" in error_msg or "quota" in error_msg.lower():
            detail_msg = (
                "We have temporarily exceeded the Gemini API rate limit. "
                "Please wait a few seconds before trying again."
            )
            raise HTTPException(status_code=429, detail=detail_msg)
        else:
            raise HTTPException(
                status_code=500,
                detail="An error occurred while communicating with the Gemini AI service. Please try again later."
            )

    except Exception as e:
        logger.exception("Unexpected error inside agent workflow")
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred in our system. The technical team has been notified."
        )
