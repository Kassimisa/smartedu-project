from fastapi import APIRouter, HTTPException, status
from app.models.schemas import UserRegister, UserLogin, Token
from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.supabase import get_supabase
from datetime import timedelta
from app.core.config import settings
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/register", response_model=Token)
async def register(user: UserRegister):
    try:
        supabase = get_supabase()
        
        # Créer l'utilisateur dans Supabase Auth
        auth_response = supabase.auth.sign_up({
            "email": user.email,
            "password": user.password,
            "options": {
                "data": {
                    "full_name": user.full_name
                }
            }
        })
        
        if not auth_response.user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create user"
            )
        
        # Créer le profil utilisateur
        supabase.table("profiles").insert({
            "user_id": auth_response.user.id,
            "email": user.email,
            "full_name": user.full_name
        }).execute()
        
        # Créer le token JWT
        access_token = create_access_token(
            data={"sub": auth_response.user.id, "email": user.email}
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": auth_response.user.id,
                "email": user.email,
                "full_name": user.full_name
            }
        }
    except Exception as e:
        logger.error(f"Registration error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )

@router.post("/login", response_model=Token)
async def login(credentials: UserLogin):
    try:
        supabase = get_supabase()
        
        # Authentifier avec Supabase
        auth_response = supabase.auth.sign_in_with_password({
            "email": credentials.email,
            "password": credentials.password
        })
        
        if not auth_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials"
            )
        
        # Récupérer le profil
        profile = supabase.table("profiles").select("*").eq(
            "user_id", auth_response.user.id
        ).execute()
        
        user_data = profile.data[0] if profile.data else {}
        
        # Créer le token JWT
        access_token = create_access_token(
            data={"sub": auth_response.user.id, "email": credentials.email}
        )
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": auth_response.user.id,
                "email": credentials.email,
                "full_name": user_data.get("full_name", "")
            }
        }
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )

@router.post("/logout")
async def logout():
    return {"message": "Logged out successfully"}
