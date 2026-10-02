import uuid
from datetime import datetime
from sqlalchemy import (
    Column,
    String,
    Text,
    DateTime,
    Boolean,
    Integer,
    ForeignKey,
    JSON
)
from sqlalchemy.orm import relationship
from app.db.session import Base


class Source(Base):
    __tablename__ = "sources"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(100), nullable=False, unique=True)
    base_url = Column(String(255), nullable=False)
    source_type = Column(String(50), nullable=False)  # standards, qco, crs, lims, services
    description = Column(Text, nullable=True)
    last_synced_at = Column(DateTime, nullable=True)
    sync_status = Column(String(50), default="idle")  # idle, syncing, success, failed
    sync_message = Column(Text, nullable=True)
    documents_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    documents = relationship("Document", back_populates="source", cascade="all, delete-orphan")


class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    source_id = Column(String(36), ForeignKey("sources.id"), nullable=True)
    document_title = Column(String(500), nullable=False)
    document_type = Column(String(100), nullable=False)  # standard, qco, certification_scheme, test_manual, circular
    source_url = Column(String(1000), nullable=False)
    
    # Specific regulatory identifiers
    is_number = Column(String(100), index=True, nullable=True)
    qco_number = Column(String(200), index=True, nullable=True)
    product_category = Column(String(200), index=True, nullable=True)
    certification_scheme = Column(String(100), nullable=True)  # Scheme-I, CRS, etc.
    
    publication_date = Column(String(50), nullable=True)
    effective_date = Column(String(50), nullable=True)
    revision_number = Column(String(50), nullable=True)
    
    content_hash = Column(String(64), nullable=False, unique=True)
    verification_status = Column(String(50), default="verified")  # verified, unverified, draft
    raw_content = Column(Text, nullable=True)
    fetched_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    source = relationship("Source", back_populates="documents")
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    document_id = Column(String(36), ForeignKey("documents.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    
    section_title = Column(String(255), nullable=True)
    clause_number = Column(String(100), nullable=True)
    text_content = Column(Text, nullable=False)
    
    # JSON metadata for fast filtering and citations
    meta_info = Column(JSON, nullable=True)
    # Stored embeddings as JSON list of floats for portable cross-database support
    embedding_json = Column(JSON, nullable=True)
    token_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="chunks")


class IndianStandard(Base):
    __tablename__ = "indian_standards"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    is_number = Column(String(100), unique=True, nullable=False, index=True)
    title = Column(String(500), nullable=False)
    product_category = Column(String(200), nullable=False, index=True)
    department = Column(String(200), nullable=True)
    status = Column(String(50), default="Active")  # Active, Under Revision, Withdrawn
    publication_year = Column(String(20), nullable=True)
    reaffirmation_year = Column(String(20), nullable=True)
    official_url = Column(String(1000), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class QualityControlOrder(Base):
    __tablename__ = "quality_control_orders"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    qco_title = Column(String(500), nullable=False)
    notification_number = Column(String(255), nullable=True)
    product_category = Column(String(200), nullable=False, index=True)
    issuing_ministry = Column(String(255), nullable=False)
    notification_date = Column(String(50), nullable=True)
    effective_date = Column(String(50), nullable=False)
    is_numbers = Column(JSON, nullable=False)  # List of applicable IS numbers
    official_url = Column(String(1000), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
