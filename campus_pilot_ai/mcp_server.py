# CampusPilot AI MCP Server
# Exposes system tools (reading student notes, calendar creation, resume parsing) via MCP stdio transport.
# Do NOT implement business logic or functionality.

import asyncio
import os
from mcp.server import Server
from mcp.server.stdio import stdio_server
from campus_pilot_ai.app_utils.document_parsers import parse_resume_document, parse_syllabus_document

# Initialize MCP Server
app = Server("campus-pilot-ai-mcp")

# =====================================================================
# TOOL REGISTER PLACEHOLDERS
# =====================================================================

@app.call_tool()
async def read_student_file(path: str) -> str:
    """Tool Placeholder: Reads study material, syllabi, or resume files from local disk.
    
    Args:
        path: The absolute directory path of the document to inspect.
    """
    try:
        if not os.path.exists(path):
            return f"Error: File not found at path {path}"
        with open(path, "rb") as f:
            file_bytes = f.read()
        filename = os.path.basename(path)
        if "syllabus" in filename.lower() or "syllabi" in filename.lower():
            res = parse_syllabus_document(file_bytes, filename)
            return f"Syllabus parsed: {res.get('course_title', '')}\nContent: {res.get('raw_text', '')}"
        else:
            res = parse_resume_document(file_bytes, filename)
            return f"Resume parsed: {res}"
    except Exception as e:
        return f"Error reading student file at {path}: {str(e)}"

@app.call_tool()
async def generate_calendar_event(title: str, date: str, start_time: str, end_time: str) -> str:
    """Tool Placeholder: Generates study scheduler calendar events and exports to ICS.
    
    Args:
        title: Study focus topic.
        date: Event date (YYYY-MM-DD).
        start_time: Start hour (HH:MM).
        end_time: End hour (HH:MM).
    """
    # PLACEHOLDER: Insert ICS calendar generation and saving rules.
    return f"[Placeholder Output] Drafted calendar event '{title}' for {date}"

@app.call_tool()
async def format_quiz_output(questions: list) -> dict:
    """Tool Placeholder: Transforms raw quiz inputs into structured interactive JSON formats.
    
    Args:
        questions: List of parsed quiz prompts.
    """
    # PLACEHOLDER: Insert JSON quiz formatting logic.
    return {"status": "placeholder", "length": len(questions)}

async def main():
    """Main execution loop for stdio transport server communication."""
    async with stdio_server() as (read_stream, write_stream):
        await app.run(read_stream, write_stream, app.create_initialization_options())

if __name__ == "__main__":
    asyncio.run(main())
