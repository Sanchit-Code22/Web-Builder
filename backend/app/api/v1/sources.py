from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.models import Source
from app.connectors.registry import connector_registry
from app.schemas.source import SourcesResponse, SourceItem

router = APIRouter()


@router.get("/sources", response_model=SourcesResponse)
def list_sources(db: Session = Depends(get_db)):
    """
    List verified BIS data sources with sync status and provenance.
    Queries database and reflects connector registry status.
    """
    db_sources = db.query(Source).all()
    source_map = {s.name: s for s in db_sources}

    items = []
    for c_info in connector_registry.list_connectors():
        db_s = source_map.get(c_info["name"])
        items.append(
            SourceItem(
                id=c_info["source_id"],
                name=c_info["name"],
                base_url=c_info["base_url"],
                source_type=c_info["source_type"],
                description=f"Official connector for {c_info['name']}",
                last_synced_at=db_s.last_synced_at if db_s else None,
                sync_status=db_s.sync_status if db_s else c_info["status"],
                documents_count=db_s.documents_count if db_s else 0
            )
        )

    # If database has additional verified sources, include them
    for s in db_sources:
        if not any(item.name == s.name for item in items):
            items.append(
                SourceItem(
                    id=s.id,
                    name=s.name,
                    base_url=s.base_url,
                    source_type=s.source_type,
                    description=s.description,
                    last_synced_at=s.last_synced_at,
                    sync_status=s.sync_status,
                    documents_count=s.documents_count
                )
            )

    return SourcesResponse(sources=items)
