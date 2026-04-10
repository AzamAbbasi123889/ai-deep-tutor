from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from services.rag_chain import query_tutor

router = APIRouter(prefix="/ask", tags=["Query"])

class QuestionRequest(BaseModel):
    question: str

@router.post("")
async def ask_question(request: QuestionRequest):
    """
    Endpoint to ask a question to the DeepTutor.
    """
    if not request.question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    
    try:
        response = query_tutor(request.question)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
