import google.generativeai as genai
from app.core.config import settings
from app.models.schemas import Question, QuestionType
import json
import uuid
from typing import List

genai.configure(api_key=settings.GOOGLE_API_KEY)

class ExamGenerator:
    def __init__(self):
        self.model = genai.GenerativeModel('gemini-pro')
    
    async def generate_questions(
        self,
        text_content: str,
        num_questions: int,
        difficulty: str,
        question_types: List[QuestionType]
    ) -> List[Question]:
        prompt = f"""
        Basé sur le texte suivant, génère {num_questions} questions de niveau {difficulty}.
        
        Types de questions à générer: {[qt.value for qt in question_types]}
        
        Texte:
        {text_content[:4000]}
        
        Retourne un JSON avec une liste de questions au format:
        {{
            "questions": [
                {{
                    "type": "multiple_choice",
                    "question": "Question text?",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correct_answer": "Option A",
                    "explanation": "Explication de la réponse"
                }}
            ]
        }}
        """
        
        response = self.model.generate_content(prompt)
        
        try:
            # Extraire le JSON de la réponse
            text = response.text
            start = text.find('{')
            end = text.rfind('}') + 1
            json_text = text[start:end]
            
            data = json.loads(json_text)
            questions = []
            
            for q in data.get("questions", [])[:num_questions]:
                questions.append(Question(
                    id=str(uuid.uuid4()),
                    type=q.get("type", "multiple_choice"),
                    question=q["question"],
                    options=q.get("options"),
                    correct_answer=q["correct_answer"],
                    explanation=q.get("explanation")
                ))
            
            return questions
        except Exception as e:
            # Fallback: générer des questions par défaut
            return self._generate_default_questions(num_questions)
    
    def _generate_default_questions(self, num: int) -> List[Question]:
        questions = []
        for i in range(num):
            questions.append(Question(
                id=str(uuid.uuid4()),
                type=QuestionType.MULTIPLE_CHOICE,
                question=f"Question exemple {i+1}",
                options=["Option A", "Option B", "Option C", "Option D"],
                correct_answer="Option A",
                explanation="Ceci est une question exemple"
            ))
        return questions
