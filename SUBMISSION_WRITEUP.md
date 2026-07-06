# Kaggle 5-Day AI Agents Capstone Submission Writeup
# Project Name: CampusPilot AI

<!-- PLACEHOLDER COMMENTS: Explain the objective, architecture details, safety patterns, and user flow when finalizing this document. -->

## 1. Problem Statement & Value Proposition
- *Problem*: College students struggle to balance academic coursework, study guides, exam preparation, and career job searches simultaneously, often using disjointed single-purpose tools.
- *Solution*: CampusPilot AI unites scheduling, quiz preparation, custom summarization, and career optimization into a single, unified Multi-Agent platform.

## 2. Agent Graph & Architectural Design
- Detailed description of the ADK 2.0 Workflow graph.
- Node coordination details (Security -> Orchestrator -> Specialists).
- (Refer to assets/architecture_diagram.png for the visual mapping).

## 3. Core AI Concepts & Implementation
- **ADK Multi-Agent Workflow**: Edge routing and state management logic.
- **Model Context Protocol (MCP)**: System access tools for local document searching and calendar exports.
- **Security Checkpoint**: PII filtering mechanisms and prompt injection triggers.
- **Human-in-the-Loop (HITL)**: Workflow pauses for schedule edits.

## 4. Evaluation & Quality Metrics
- Details on dataset tests conducted under `tests/eval/`.
- Response safety, correctness, and latency metrics.

## 5. Visual Demonstration
- (Refer to assets/cover_page_banner.png).
- Walkthrough instructions matching DEMO_SCRIPT.txt.
