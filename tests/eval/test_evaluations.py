# CampusPilot AI Evaluation Framework
# Evaluates generated results using LLM-as-a-judge patterns and scoring metrics.
# Do NOT implement business logic.

import pytest
from google.adk.apps import App
from google.adk.runners import InMemoryRunner
from google.genai import types
from campus_pilot_ai.agent import workflow

from campus_pilot_ai.fast_api_app import run_workflow_with_retry

@pytest.mark.asyncio
async def test_eval_dataset_routing():
    """Runs evaluations to verify queries route to correct agents in the graph."""
    eval_dataset = [
        {"input": "[Study Scheduling Planner] Schedule a study session for tomorrow", "expected_agent": "study_planner"},
        {"input": "[Resume Help] Scrub this resume: test@gmail.com", "expected_agent": "resume_coach"},
        {"input": "[General Study Concept] Explain recursion in Python", "expected_agent": "study_coach"}
    ]
    
    app = App(name="campus_pilot_app", root_agent=workflow)
    runner = InMemoryRunner(app=app)
    
    for item in eval_dataset:
        session = await runner.session_service.create_session(
            app_name="campus_pilot_app", user_id="student_user"
        )
        new_msg = types.Content(
            role="user",
            parts=[types.Part.from_text(text=item["input"])]
        )
        
        final_output = await run_workflow_with_retry(runner, session.id, new_msg)
        
        assert final_output is not None
        assert isinstance(final_output, dict)
        assert final_output.get("agent_used") == item["expected_agent"]
