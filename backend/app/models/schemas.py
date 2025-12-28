from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

# Auth Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

# Document Schemas
class DocumentUpload(BaseModel):
    filename: str
    content_type: str

class DocumentResponse(BaseModel):
    id: str
    filename: str
    content_type: str
    size: int
    upload_date: datetime
    user_id: str
    status: str = "processed"

# Exam Schemas
class QuestionType(str, Enum):
    MULTIPLE_CHOICE = "multiple_choice"
    TRUE_FALSE = "true_false"
    SHORT_ANSWER = "short_answer"

class Question(BaseModel):
    id: str
    type: QuestionType
    question: str
    options: Optional[List[str]] = None
    correct_answer: str
    explanation: Optional[str] = None

class ExamGenerationRequest(BaseModel):
    document_id: str
    num_questions: int = Field(default=10, ge=5, le=50)
    difficulty: str = Field(default="medium")
    question_types: List[QuestionType] = [QuestionType.MULTIPLE_CHOICE]

class ExamResponse(BaseModel):
    id: str
    document_id: str
    title: str
    questions: List[Question]
    created_at: datetime
    duration_minutes: int = 30

class ExamSubmission(BaseModel):
    exam_id: str
    answers: Dict[str, str]

class ExamResult(BaseModel):
    exam_id: str
    score: float
    total_questions: int
    correct_answers: int
    details: List[Dict[str, Any]]
    submitted_at: datetime

# Akinator Schemas
class AkinatorQuestion(BaseModel):
    question: str
    options: List[str]
    step: int

class AkinatorAnswer(BaseModel):
    game_id: str
    answer: str

class AkinatorResult(BaseModel):
    school_name: str
    confidence: float
    description: str
    characteristics: List[str]

# Stats Schemas
class UserStats(BaseModel):
    total_documents: int
    total_exams: int
    average_score: float
    total_time_spent: int
    recent_activity: List[Dict[str, Any]]
