# CampusPilot AI Document Parsers
# Utility methods for parsing and extracting raw text from resume documents or study syllabi.
# Do NOT implement business logic.

from typing import Dict

def parse_resume_document(file_bytes: bytes, filename: str) -> str:
    """Extracts raw text content from uploaded CV files (PDF, DOCX, TXT).
    
    Args:
        file_bytes: Raw binary content of the file.
        filename: Original file name.
    """
    # PLACEHOLDER: Insert PDF/DOCX parser library code (e.g. PyPDF2 or python-docx).
    return f"[Placeholder Text] Parsed resume contents of file: {filename}"

def parse_syllabus_document(file_bytes: bytes, filename: str) -> Dict[str, str]:
    """Scans study course guidelines to extract class lists and assignment dates.
    
    Args:
        file_bytes: Raw binary content of the file.
        filename: Original file name.
    """
    # PLACEHOLDER: Insert course schedule information extracting logic.
    return {
        "course_title": "Introduction to AI Agents",
        "raw_text": f"[Placeholder Text] Parsed course syllabus from: {filename}"
    }
