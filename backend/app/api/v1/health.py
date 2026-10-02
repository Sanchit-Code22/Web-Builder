from fastapi import APIRouter, Depends, status, Response
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.session import get_db
from app.db.models import Document, DocumentChunk
from app.core.config import settings
from app.schemas.health import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    db_status = "connected"
    db_type = "sqlite" if settings.USE_SQLITE_FALLBACK else "postgresql"
    doc_count = 0
    chunk_count = 0

    try:
        db.execute(text("SELECT 1"))
        doc_count = db.query(Document).count()
        chunk_count = db.query(DocumentChunk).count()
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    is_ok = "unhealthy" not in db_status

    return HealthResponse(
        status="ok" if is_ok else "degraded",
        version="1.0.0",
        environment=settings.ENVIRONMENT,
        database={
            "status": db_status,
            "engine": db_type,
            "vector_search": "pgvector_ready" if not settings.USE_SQLITE_FALLBACK else "local_vector_ready",
            "indexed_documents": doc_count,
            "indexed_chunks": chunk_count,
        },
        services={
            "llm_provider": "openai" if settings.OPENAI_API_KEY else "deterministic_grounded_offline",
            "model": settings.OPENAI_MODEL if settings.OPENAI_API_KEY else "grounded_rule_synthesis_v1",
            "embedding_model": settings.EMBEDDING_MODEL if settings.OPENAI_API_KEY else "deterministic_embedding_v1",
        }
    )


@router.get("/ready")
def readiness_check(response: Response, db: Session = Depends(get_db)):
    """Kubernetes / Docker Compose readiness probe."""
    try:
        db.execute(text("SELECT 1"))
        doc_count = db.query(Document).count()
        if doc_count == 0:
            response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
            return {"ready": False, "reason": "Knowledge base not seeded"}
        return {"ready": True, "documents": doc_count}
    except Exception as e:
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        return {"ready": False, "error": str(e)}


@router.get("/live")
def liveness_check():
    """Kubernetes / Docker Compose liveness probe."""
    return {"live": True}
