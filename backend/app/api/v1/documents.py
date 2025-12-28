from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, status
from app.models.schemas import DocumentResponse
from app.core.security import get_current_user
from app.core.supabase import get_supabase
from app.services.document_processor import DocumentProcessor
import uuid
from datetime import datetime
import os
import aiofiles
from app.core.config import settings

router = APIRouter()
doc_processor = DocumentProcessor()

@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    # Vérifier l'extension
    file_ext = os.path.splitext(file.filename)[1].lower()
    if file_ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type {file_ext} not allowed"
        )
    
    # Créer le dossier d'upload s'il n'existe pas
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    # Générer un ID unique
    doc_id = str(uuid.uuid4())
    file_path = os.path.join(settings.UPLOAD_DIR, f"{doc_id}{file_ext}")
    
    # Sauvegarder le fichier
    async with aiofiles.open(file_path, 'wb') as f:
        content = await file.read()
        if len(content) > settings.MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File too large"
            )
        await f.write(content)
    
    # Traiter le document
    text_content = await doc_processor.extract_text(file_path, file_ext)
    
    # Sauvegarder dans Supabase
    supabase = get_supabase()
    document_data = {
        "id": doc_id,
        "user_id": current_user["user_id"],
        "filename": file.filename,
        "content_type": file.content_type,
        "size": len(content),
        "file_path": file_path,
        "text_content": text_content,
        "upload_date": datetime.utcnow().isoformat(),
        "status": "processed"
    }
    
    supabase.table("documents").insert(document_data).execute()
    
    return DocumentResponse(**document_data)

@router.get("/", response_model=list[DocumentResponse])
async def get_documents(current_user: dict = Depends(get_current_user)):
    supabase = get_supabase()
    result = supabase.table("documents").select("*").eq(
        "user_id", current_user["user_id"]
    ).order("upload_date", desc=True).execute()
    
    return result.data

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase()
    result = supabase.table("documents").select("*").eq("id", document_id).eq(
        "user_id", current_user["user_id"]
    ).execute()
    
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    return result.data[0]

@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):
    supabase = get_supabase()
    
    # Récupérer le document
    result = supabase.table("documents").select("*").eq("id", document_id).eq(
        "user_id", current_user["user_id"]
    ).execute()
    
    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )
    
    # Supprimer le fichier physique
    file_path = result.data[0]["file_path"]
    if os.path.exists(file_path):
        os.remove(file_path)
    
    # Supprimer de la base de données
    supabase.table("documents").delete().eq("id", document_id).execute()
    
    return {"message": "Document deleted successfully"}
