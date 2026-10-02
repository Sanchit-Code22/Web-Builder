from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.llm.service import chatbot_service
from app.schemas.chat import ChatRequest, ChatResponse

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Conversational AI Assistant Endpoint for Indian Standards & BIS Services.
    Retrieves grounded evidence from official BIS documents and synthesizes
    verified answers with citations, identified standards, QCOs, and next steps.
    """
    return chatbot_service.answer_query(
        message=request.message,
        db=db,
        product_category=request.product_category,
        top_k=5
    )
