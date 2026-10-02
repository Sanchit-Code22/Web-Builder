from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class Citation(BaseModel):
    title: str
    url: str
    section: Optional[str] = None
    source_date: Optional[str] = None
    relevance: Optional[str] = None


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, description="User's query")
    conversation_id: Optional[str] = None
    product_category: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    citations: List[Citation] = []
    identified_standards: List[str] = []
    potential_qcos: List[str] = []
    next_steps: List[str] = []
    confidence: Literal["high", "medium", "low", "insufficient_evidence"] = "high"
    follow_up_questions: List[str] = []
