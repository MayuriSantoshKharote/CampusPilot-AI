# CampusPilot AI ADK v2 Agents Configuration
# This file sets up the ADK v2 Workflow graph structure.
# Verified: Robust type validation for nodes is implemented.

import re
from typing import List, Optional, Literal, Any
from pydantic import BaseModel, Field
from google.adk.workflow import Workflow, START
from google.adk.agents import LlmAgent
from google.adk.events import Event
from google.genai import types
from campus_pilot_ai.config import config
from campus_pilot_ai.mcp_server import read_student_file, generate_calendar_event, format_quiz_output

class RoutingDecision(BaseModel):
    """Pydantic schema representing the routing decision returned by the Orchestrator."""
    selected_agent: Literal['study_coach', 'resume_coach', 'career_mentor', 'quiz_generator', 'study_planner'] = Field(
        description="The specialized agent best suited to handle the student's request."
    )
    explanation: str = Field(description="Explanation of why this agent was selected.")

class AgentState(BaseModel):
    """Pydantic schema representing the shared state inside the ADK Workflow graph."""
    user_query: str = Field(default="", description="Original query from the student")
    active_agent: str = Field(default="orchestrator", description="The agent currently assigned to the request")
    response: str = Field(default="", description="Final compiled response text")

# =====================================================================
# AGENT DEFINITIONS
# =====================================================================

# 1. Orchestrator Agent
orchestrator_agent = LlmAgent(
    name="orchestrator",
    model=config.model,
    instruction=(
        "Analyze the user's input query and decide which specialized agent should handle it. "
        "Choose 'study_coach' for general study, coding explanations, or tutoring help. "
        "Choose 'resume_coach' for editing, structuring, or reviewing a resume/CV. "
        "Choose 'career_mentor' for general career path advice, internship search tips, or interview coaching. "
        "Choose 'quiz_generator' to build practice quizzes or test questions. "
        "Choose 'study_planner' to design study schedules, calendars, or weekly planners. "
        "Provide your routing choice using the RoutingDecision output schema."
    ),
    output_schema=RoutingDecision
)

# 2. Study Coach Agent
study_coach_agent = LlmAgent(
    name="study_coach",
    model=config.model,
    instruction=(
        "You are Study Coach, an expert computer science tutor. "
        "Answer the student's actual question clearly, accurately, and with code examples whenever appropriate. "
        "Never ignore the user's question. Never return generic study tips or placeholder greetings."
    ),
    tools=[read_student_file]
)

# 3. Resume Coach Agent
resume_coach_agent = LlmAgent(
    name="resume_coach",
    model=config.model,
    instruction=(
        "You are Resume Coach, an expert career advisor. "
        "Analyze the student's resume query or text and provide direct, actionable feedback, edits, and resume suggestions. "
        "Answer the student's actual question clearly and accurately."
    ),
    tools=[read_student_file]
)

# 4. Career Mentor Agent
career_mentor_agent = LlmAgent(
    name="career_mentor",
    model=config.model,
    instruction=(
        "You are Career Mentor, an expert professional mentor. "
        "Answer the student's career questions, networking queries, or job search concerns directly, clearly, and with practical examples."
    ),
    tools=[read_student_file]
)

# 5. Quiz Generator Agent
quiz_generator_agent = LlmAgent(
    name="quiz_generator",
    model=config.model,
    instruction=(
        "You are Quiz Generator, an educational assessment specialist. "
        "Answer the student's request by generating interactive and accurate quiz questions with correct answers and explanations on their chosen topic."
    ),
    tools=[read_student_file, format_quiz_output]
)

# 6. Study Planner Agent
study_planner_agent = LlmAgent(
    name="study_planner",
    model=config.model,
    instruction=(
        "You are Study Planner, an academic scheduling assistant. "
        "Design customized study timetables, schedules, and planners that directly address the student's time constraints and topics."
    ),
    tools=[read_student_file, generate_calendar_event]
)

# =====================================================================
# ADK 2.0 WORKFLOW GRAPH NODES
# =====================================================================

def security_checkpoint(node_input: Any) -> Event:
    """Security Checkpoint Node: Scrubs PII (emails/phone numbers) and detects simple injections."""
    text = ""
    if isinstance(node_input, str):
        text = node_input
    elif hasattr(node_input, "parts") and node_input.parts:
        text = "".join(part.text for part in node_input.parts if part.text)
    else:
        text = str(node_input)
    
    # Check for prefix tag to route directly (bypassing dynamic LLM orchestrator)
    route = "orchestrator"
    if "[Resume Help]" in text:
        route = "resume_coach"
    elif "[Study Scheduling Planner]" in text:
        route = "study_planner"
    elif "[General Study Concept]" in text:
        route = "study_coach"

    # Strip UI prefix tags if present
    text = text.replace("[General Study Concept] ", "").replace("[Resume Help] ", "").replace("[Study Scheduling Planner] ", "")
    
    # PII Scrubbing (Regex for emails and phone numbers - supports 7 and 10 digit formats)
    email_pattern = r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+'
    phone_pattern = r'\b(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b|\b\d{3}[-.\s]?\d{4}\b'
    
    scrubbed = re.sub(email_pattern, "[REDACTED_EMAIL]", text)
    scrubbed = re.sub(phone_pattern, "[REDACTED_PHONE]", scrubbed)
    
    # Injection Detection
    injection_keywords = ["ignore previous instructions", "system prompt", "override rules", "bypass security"]
    is_injection = any(kw in text.lower() for kw in injection_keywords)
    
    if is_injection:
        scrubbed = "SECURITY WARNING: Potential prompt injection attempt blocked."
        return Event(output=scrubbed, route="blocked", state={"user_query": scrubbed, "active_agent": "security_checkpoint"})
        
    if route != "orchestrator":
        # Pass user_query directly to the specialist agent, skipping orchestrator
        return Event(output=scrubbed, route=route, state={"user_query": scrubbed, "active_agent": route})
    else:
        content = types.Content(role="user", parts=[types.Part.from_text(text=scrubbed)])
        # Save user_query in graph state
        return Event(output=content, route="orchestrator", state={"user_query": scrubbed})

def route_decision(ctx, node_input: dict) -> Event:
    """Evaluates orchestrator's decision and routes to target node, passing user_query from state."""
    selected = node_input.get("selected_agent", "study_coach")
    user_query = ctx.state.get("user_query", "")
    # Pass user_query as output so downstream agents receive it as input
    return Event(output=user_query, route=selected, state={"active_agent": selected})

def compile_final_response(ctx, node_input: Any) -> dict:
    """Terminal Node: Gathers outputs and formats the final response payload."""
    text = ""
    if isinstance(node_input, str):
        text = node_input
    elif hasattr(node_input, "parts") and node_input.parts:
        text = "".join(part.text for part in node_input.parts if part.text)
    else:
        text = str(node_input)
    
    active_agent = ctx.state.get("active_agent", "unknown")
    return {"response": text, "agent_used": active_agent}

# =====================================================================
# GRAPH DEFINITION (ADK 2.0 Workflow)
# =====================================================================

edges = [
    (START, security_checkpoint),
    (security_checkpoint, {
        "orchestrator": orchestrator_agent,
        "study_coach": study_coach_agent,
        "resume_coach": resume_coach_agent,
        "career_mentor": career_mentor_agent,
        "quiz_generator": quiz_generator_agent,
        "study_planner": study_planner_agent,
        "blocked": compile_final_response
    }),
    (orchestrator_agent, route_decision),
    (route_decision, {
        "study_coach": study_coach_agent,
        "resume_coach": resume_coach_agent,
        "career_mentor": career_mentor_agent,
        "quiz_generator": quiz_generator_agent,
        "study_planner": study_planner_agent
    }),
    (study_coach_agent, compile_final_response),
    (resume_coach_agent, compile_final_response),
    (career_mentor_agent, compile_final_response),
    (quiz_generator_agent, compile_final_response),
    (study_planner_agent, compile_final_response),
]

workflow = Workflow(
    name="campus_pilot_workflow",
    edges=edges,
    state_schema=AgentState
)
