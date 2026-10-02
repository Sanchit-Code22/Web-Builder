from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1)
    product_category: Optional[str] = None
    is_number: Optional[str] = None
    document_type: Optional[str] = None
    top_k: int = Field(default=5, ge=1, le=20)


class SearchResultItem(BaseModel):
    id: str
    title: str
    document_type: str
    source_url: str
    snippet: str
    is_number: Optional[str] = None
    qco_number: Optional[str] = None
    publication_date: Optional[str] = None
    effective_date: Optional[str] = None
    score: float


class SearchResponse(BaseModel):
    query: str
    total_results: int
    results: List[SearchResultItem]
