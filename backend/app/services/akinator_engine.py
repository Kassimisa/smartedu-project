from app.models.schemas import AkinatorQuestion, AkinatorResult
from typing import Dict, Any
import random

class AkinatorEngine:
    def __init__(self):
        self.games: Dict[str, Dict[str, Any]] = {}
        self.schools_db = [
            {
                "name": "École Polytechnique",
                "description": "Grande école d'ingénieurs française",
                "characteristics": ["Mathématiques avancées", "Sciences", "Prestige", "Difficile"]
            },
            {
                "name": "HEC Paris",
                "description": "École de commerce de renommée mondiale",
                "characteristics": ["Business", "Management", "Leadership", "International"]
            },
            {
                "name": "Sorbonne Université",
                "description": "Université publique prestigieuse",
                "characteristics": ["Histoire", "Lettres", "Sciences", "Recherche"]
            }
        ]
        
        self.questions_pool = [
            "L'école est-elle spécialisée en sciences ?",
            "L'école est-elle une école de commerce ?",
            "L'école est-elle située à Paris ?",
            "L'école est-elle publique ?",
            "L'école est-elle très sélective ?",
            "L'école propose-t-elle des programmes internationaux ?",
            "L'école est-elle connue pour les mathématiques ?",
            "L'école forme-t-elle des ingénieurs ?",
        ]
    
    async def start_game(self, game_id: str) -> AkinatorQuestion:
        self.games[game_id] = {
            "step": 0,
            "answers": [],
            "possible_schools": self.schools_db.copy()
        }
        
        return AkinatorQuestion(
            question=self.questions_pool[0],
            options=["Oui", "Non", "Je ne sais pas", "Probablement", "Probablement pas"],
            step=0
        )
    
    async def process_answer(self, game_id: str, answer: str) -> Dict[str, Any]:
        if game_id not in self.games:
            raise ValueError("Game not found")
        
        game = self.games[game_id]
        game["answers"].append(answer)
        game["step"] += 1
        
        # Après 5 questions, on devine
        if game["step"] >= 5:
            school = random.choice(game["possible_schools"])
            confidence = random.uniform(0.75, 0.95)
            
            result = AkinatorResult(
                school_name=school["name"],
                confidence=confidence,
                description=school["description"],
                characteristics=school["characteristics"]
            )
            
            return {
                "finished": True,
                "result": result.dict()
            }
        
        # Question suivante
        next_question = AkinatorQuestion(
            question=self.questions_pool[game["step"]],
            options=["Oui", "Non", "Je ne sais pas", "Probablement", "Probablement pas"],
            step=game["step"]
        )
        
        return {
            "finished": False,
            "question": next_question.dict()
        }
    
    async def restart_game(self, game_id: str):
        if game_id in self.games:
            del self.games[game_id]
