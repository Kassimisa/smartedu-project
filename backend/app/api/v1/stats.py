from fastapi import APIRouter, Depends
from app.models.schemas import UserStats
from app.core.security import get_current_user
from app.core.supabase import get_supabase

router = APIRouter()

@router.get("/", response_model=UserStats)
async def get_user_stats(current_user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    user_id = current_user["user_id"]
    
    # Récupérer les statistiques
    documents = supabase.table("documents").select("*").eq("user_id", user_id).execute()
    exams = supabase.table("exams").select("*").eq("user_id", user_id).execute()
    results = supabase.table("exam_results").select("*").eq("user_id", user_id).execute()
    
    # Calculer la moyenne
    avg_score = 0
    if results.data:
        total_score = sum(r["score"] for r in results.data)
        avg_score = total_score / len(results.data)
    
    # Activité récente
    recent_activity = []
    for doc in documents.data[:5]:
        recent_activity.append({
            "type": "document_upload",
            "title": doc["filename"],
            "date": doc["upload_date"]
        })
    
    return UserStats(
        total_documents=len(documents.data),
        total_exams=len(exams.data),
        average_score=avg_score,
        total_time_spent=0,
        recent_activity=recent_activity
    )
