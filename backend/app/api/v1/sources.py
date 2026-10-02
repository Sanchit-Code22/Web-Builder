from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.source import SourcesResponse, SourceItem

router = APIRouter()


@router.get("/sources", response_model=SourcesResponse)
def list_sources(db: Session = Depends(get_db)):
    """
    List verified BIS data sources with sync status and provenance.
    """
    sources = [
        SourceItem(
            id="src-bis-gov",
            name="Bureau of Indian Standards Official Portal",
            base_url="https://www.bis.gov.in/",
            source_type="services",
            description="Central BIS portal with QCO notifications, Scheme manuals, and compulsory certification lists.",
            last_synced_at=None,
            sync_status="idle",
            documents_count=120
        ),
        SourceItem(
            id="src-standards-bis",
            name="BIS Standards Portal (Know Your Standards)",
            base_url="https://standards.bis.gov.in/",
            source_type="standards",
            description="Indian Standards database, amendments, status, and committee catalogs.",
            last_synced_at=None,
            sync_status="idle",
            documents_count=85
        ),
        SourceItem(
            id="src-manakonline",
            name="Manakonline e-BIS Portal",
            base_url="https://www.manakonline.in/",
            source_type="services",
            description="Online licensing, Scheme-I certification, and manufacturer compliance portal.",
            last_synced_at=None,
            sync_status="idle",
            documents_count=45
        ),
        SourceItem(
            id="src-crsbis",
            name="Compulsory Registration Scheme (CRS) Portal",
            base_url="https://www.crsbis.in/",
            source_type="crs",
            description="MeitY and MNRE electronic product registration, recognized test labs, and CRO orders.",
            last_synced_at=None,
            sync_status="idle",
            documents_count=70
        ),
        SourceItem(
            id="src-lims",
            name="Laboratory Information Management System (LIMS)",
            base_url="https://lims.bis.gov.in/",
            source_type="lims",
            description="BIS recognized laboratories, testing scope, test fees, and sampling facilities.",
            last_synced_at=None,
            sync_status="idle",
            documents_count=30
        )
    ]
    return SourcesResponse(sources=sources)
