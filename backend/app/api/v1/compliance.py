from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.compliance.engine import compliance_engine
from app.schemas.compliance import ComplianceCheckRequest, ComplianceCheckResponse

router = APIRouter()


@router.post("/compliance/check", response_model=ComplianceCheckResponse)
def check_compliance(request: ComplianceCheckRequest, db: Session = Depends(get_db)):
    """
    Structured Deterministic Product-to-Standard & QCO Compliance Rule Engine.
    Evaluates product scope, variants, jurisdiction, exclusions, and effective dates.
    """
    return compliance_engine.evaluate_compliance(request=request, db=db)
