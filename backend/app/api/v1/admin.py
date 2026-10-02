from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from typing import Dict, Any
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.db.session import get_db, SessionLocal
from app.db.models import Document, DocumentChunk, Source
from app.connectors.registry import connector_registry
from app.core.logging import logger

router = APIRouter()


class IngestRequest(BaseModel):
    source_id: str = "src-all"
    force_resync: bool = False


def run_background_sync(source_id: str):
    db = SessionLocal()
    try:
        logger.info(f"Background ingestion job started for {source_id}")
        connector_registry.sync_source(source_id, db)
        logger.info(f"Background ingestion job finished for {source_id}")
    except Exception as e:
        logger.error(f"Background ingestion job error for {source_id}: {e}")
    finally:
        db.close()


@router.post("/admin/ingest")
def trigger_ingestion(
    request: IngestRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """
    Trigger official source ingestion pipeline.
    Runs asynchronously in background or synchronously based on source size.
    """
    if request.source_id not in ["src-all", "src-bis-scheme-1", "src-bis-scheme-2", "src-bis-upcoming-qco", "src-bis-lims"]:
        raise HTTPException(status_code=404, detail=f"Source ID '{request.source_id}' not recognized.")

    # Schedule background ingestion
    background_tasks.add_task(run_background_sync, request.source_id)

    return {
        "status": "triggered",
        "target_source": request.source_id,
        "message": f"Ingestion pipeline queued for source '{request.source_id}'. Incremental updates and SHA-256 deduplication active."
    }


@router.get("/admin/ingestion-status")
def ingestion_status(db: Session = Depends(get_db)):
    """
    Get current ingestion telemetry from database.
    """
    total_docs = db.query(Document).count()
    total_chunks = db.query(DocumentChunk).count()
    sources = db.query(Source).all()

    last_sync = None
    if sources:
        sync_dates = [s.last_synced_at for s in sources if s.last_synced_at]
        if sync_dates:
            last_sync = max(sync_dates).isoformat()

    return {
        "active_jobs": 0,
        "last_sync_timestamp": last_sync,
        "total_documents_ingested": total_docs,
        "total_chunks_indexed": total_chunks,
        "connectors": connector_registry.list_connectors(),
        "status": "ready"
    }
