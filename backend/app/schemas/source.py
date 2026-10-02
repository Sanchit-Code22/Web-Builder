from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel


class SourceItem(BaseModel):
    id: str
    name: str
    base_url: str
    source_type: str
    description: Optional[str] = None
    last_synced_at: Optional[datetime] = None
    sync_status: str
    documents_count: int


class SourcesResponse(BaseModel):
    sources: List[SourceItem]
