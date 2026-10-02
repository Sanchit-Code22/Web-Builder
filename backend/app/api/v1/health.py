from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.session import get_db
from app.core.config import settings
from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    db_status = "connected"
    db_type = "sqlite" if settings.USE_SQLITE_FALLBACK else "postgresql"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return HealthResponse(
        status="ok" if "unhealthy" not in db_status else "degraded",
        version="1.0.0",
        environment=settings.ENVIRONMENT,
        database={
            "status": db_status,
            "engine": db_type,
            "vector_search": "pgvector_ready" if not settings.USE_SQLITE_FALLBACK else "local_vector_ready"
        },
        services={
            "llm_provider": "openai" if settings.OPENAI_API_KEY else "local_mock_ready",
            "model": settings.OPENAI_MODEL,
            "embedding_model": settings.EMBEDDING_MODEL
        }
    )
