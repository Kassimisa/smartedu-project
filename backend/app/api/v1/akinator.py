from fastapi import APIRouter, Depends, HTTPException
from app.models.schemas import AkinatorQuestion, AkinatorAnswer, AkinatorResult
from app.core.security import get_current_user
from app.services.akinator_engine import AkinatorEngine
import uuid

router = APIRouter()
akinator = AkinatorEngine()

@router.post("/start", response_model=dict)
async def start_game(current_user: dict = Depends(get_current_user)):
    game_id = str(uuid.uuid4())
    question = await akinator.start_game(game_id)
    
    return {
        "game_id": game_id,
        "question": question.dict()
    }

@router.post("/answer", response_model=dict)
async def answer_question(
    answer: AkinatorAnswer,
    current_user: dict = Depends(get_current_user)
):
    result = await akinator.process_answer(answer.game_id, answer.answer)
    
    if result.get("finished"):
        return {
            "finished": True,
            "result": result["result"]
        }
    else:
        return {
            "finished": False,
            "question": result["question"]
        }

@router.post("/restart/{game_id}")
async def restart_game(
    game_id: str,
    current_user: dict = Depends(get_current_user)
):
    await akinator.restart_game(game_id)
    return {"message": "Game restarted"}
