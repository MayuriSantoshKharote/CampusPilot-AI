# CampusPilot AI Typings & Schema Structures
# Contains shared Pydantic validation structures for API calls.
# Do NOT implement business logic.

from typing import List, Optional
from pydantic import BaseModel, Field

class QuizQuestion(BaseModel):
    id: str = Field(..., description="Unique question ID")
    question_text: str = Field(..., description="The quiz question text")
    options: List[str] = Field(..., description="List of multi-choice answers")
    correct_option_index: int = Field(..., description="Index of the correct answer option")
    explanation: str = Field(..., description="Conceptual breakdown explaining the solution")

class QuizData(BaseModel):
    quiz_title: str = Field(..., description="Study guide topic header")
    questions: List[QuizQuestion] = Field(..., description="Collection of generated quiz questions")

class ResumeCritiqueItem(BaseModel):
    section: str = Field(..., description="Target section (e.g., Education, Experience)")
    issue_found: str = Field(..., description="Details regarding formatting or style errors")
    suggestion: str = Field(..., description="Actionable verb/rewrite suggestion")

class CareerAnalysis(BaseModel):
    job_fit_percentage: int = Field(..., ge=0, le=100, description="Match score for target job listing")
    critiques: List[ResumeCritiqueItem] = Field(..., description="Detailed feedback points")
    interview_questions: List[str] = Field(..., description="Suggested mock questions")
