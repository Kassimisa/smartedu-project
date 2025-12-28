from fastapi import APIRouter, Depends, HTTPException, status
from app.models.schemas import ExamGenerationRequest, ExamResponse, ExamSubmission, ExamResult
from app.core.security import get_current_user
from app.core.supabase import get_supabase
from app.services.exam_generator import ExamGenerator
import uuid
from datetime import datetime

router = APIRouter()
exam_generator = ExamGenerator()

@router.post("/generate", response_model=ExamResponse)
async def generate_exam(
    request: ExamGenerationRequest,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase()
    
    # Récupérer le document
    doc_result = supabase.table("documents").select("*").eq(
        "id", request.document_id
    ).eq("user_id", current_user["user_id"]).execute()
    
    if not doc_result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    document = doc_result.data[0]
    
    # Générer l'examen
    questions = await exam_generator.generate_questions(
        text_content=document["text_content"],
        num_questions=request.num_questions,
        difficulty=request.difficulty,
        question_types=request.question_types
    )
    
    # Sauvegarder l'examen
    exam_id = str(uuid.uuid4())
    exam_data = {
        "id": exam_id,
        "user_id": current_user["user_id"],
        "document_id": request.document_id,
        "title": f"Exam: {document['filename']}",
        "questions": [q.dict() for q in questions],
        "created_at": datetime.utcnow().isoformat(),
        "duration_minutes": 30
    }
    
    supabase.table("exams").insert(exam_data).execute()
    
    return ExamResponse(**exam_data)

@router.get("/", response_model=list[ExamResponse])
async def get_exams(current_user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    result = supabase.table("exams").select("*").eq(
        "user_id", current_user["user_id"]
    ).order("created_at", desc=True).execute()
    
    return result.data

@router.get("/{exam_id}", response_model=ExamResponse)
async def get_exam(
    exam_id: str,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase()
    result = supabase.table("exams").select("*").eq("id", exam_id).eq(
        "user_id", current_user["user_id"]
    ).execute()
    
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    return result.data[0]

@router.post("/submit", response_model=ExamResult)
async def submit_exam(
    submission: ExamSubmission,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase()
    
    # Récupérer l'examen
    exam_result = supabase.table("exams").select("*").eq(
        "id", submission.exam_id
    ).eq("user_id", current_user["user_id"]).execute()
    
    if not exam_result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    exam = exam_result.data[0]
    questions = exam["questions"]
    
    # Évaluer les réponses
    correct_count = 0
    details = []
    
    for question in questions:
        q_id = question["id"]
        user_answer = submission.answers.get(q_id, "")
        is_correct = user_answer.lower().strip() == question["correct_answer"].lower().strip()
        
        if is_correct:
            correct_count += 1
        
        details.append({
            "question_id": q_id,
            "question": question["question"],
            "user_answer": user_answer,
            "correct_answer": question["correct_answer"],
            "is_correct": is_correct,
            "explanation": question.get("explanation", "")
        })
    
    total_questions = len(questions)
    score = (correct_count / total_questions) * 100 if total_questions > 0 else 0
    
    # Sauvegarder le résultat
    result_data = {
        "exam_id": submission.exam_id,
        "user_id": current_user["user_id"],
        "score": score,
        "total_questions": total_questions,
        "correct_answers": correct_count,
        "details": details,
        "submitted_at": datetime.utcnow().isoformat()
    }
    
    supabase.table("exam_results").insert(result_data).execute()
    
    return ExamResult(**result_data)
