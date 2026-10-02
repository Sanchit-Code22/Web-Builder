from typing import List, Optional, Literal, Dict, Any
from pydantic import BaseModel, Field


class ComplianceCheckRequest(BaseModel):
    product_name: str = Field(..., min_length=1)
    manufacturer_location: str = Field(default="India")
    intended_market: str = Field(default="India")
    product_variant: Optional[str] = None
    intended_use: Optional[str] = None


class ComplianceCheckResponse(BaseModel):
    identified_standards: List[str] = []
    potential_qcos: List[str] = []
    certification_scheme: Optional[str] = None
    effective_date: Optional[str] = None
    evidence: List[Dict[str, Any]] = []
    confidence: Literal["high", "medium", "low", "insufficient_evidence"] = "insufficient_evidence"
    missing_information: List[str] = []
    next_steps: List[str] = []
