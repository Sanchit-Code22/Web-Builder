import hashlib
import uuid
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.db.models import Document, DocumentChunk, Source
from app.ingestion.cleaner import clean_text
from app.ingestion.chunker import StructureAwareChunker
from app.ingestion.seed_data import MVP_REGULATORY_DOCUMENTS
from app.core.logging import logger


class IngestionPipeline:
    """
    Complete Document Ingestion and Structuring Pipeline:
    Text Extraction -> Cleaning -> Metadata Extraction -> Structure-Aware Chunking -> Relational & Vector Persistence.
    """

    def __init__(self):
        self.chunker = StructureAwareChunker(
            target_chunk_size=900,
            max_chunk_size=1400,
            chunk_overlap=150
        )

    def ingest_document(
        self,
        doc_payload: Dict[str, Any],
        db: Session,
        source_id: str = "src-official-corpus"
    ) -> Dict[str, Any]:
        """Ingest a single regulatory document with structure-aware chunking."""
        raw_text = clean_text(doc_payload["raw_content"])
        content_hash = hashlib.sha256(raw_text.encode("utf-8")).hexdigest()

        # Check if already ingested with exact hash
        existing_doc = db.query(Document).filter(Document.content_hash == content_hash).first()
        if existing_doc:
            logger.info(f"Skipping document '{doc_payload['document_title']}' - unchanged hash {content_hash[:8]}")
            return {
                "status": "skipped",
                "document_id": existing_doc.id,
                "reason": "duplicate_content_hash"
            }

        # Ensure source exists in DB
        source = db.query(Source).filter(Source.id == source_id).first()
        if not source:
            source = Source(
                id=source_id,
                name="BIS Verified Knowledge Base",
                base_url="https://www.bis.gov.in/",
                source_type="regulatory_corpus",
                description="Core regulatory corpus covering standards, QCOs, and testing procedures."
            )
            db.add(source)
            db.commit()

        # Create Document record
        doc_id = str(uuid.uuid4())
        doc = Document(
            id=doc_id,
            source_id=source.id,
            document_title=doc_payload["document_title"],
            document_type=doc_payload.get("document_type", "standard_specification"),
            source_url=doc_payload["source_url"],
            is_number=doc_payload.get("is_number"),
            qco_number=doc_payload.get("qco_number"),
            product_category=doc_payload.get("product_category"),
            certification_scheme=doc_payload.get("certification_scheme"),
            publication_date=doc_payload.get("publication_date"),
            effective_date=doc_payload.get("effective_date"),
            content_hash=content_hash,
            verification_status="verified",
            raw_content=raw_text
        )
        db.add(doc)
        db.flush()

        # Perform Structure-Aware Chunking
        chunk_payloads = self.chunker.chunk_document(
            document_title=doc.document_title,
            full_text=raw_text,
            is_number=doc.is_number,
            qco_number=doc.qco_number,
            certification_scheme=doc.certification_scheme
        )

        for cp in chunk_payloads:
            chunk_record = DocumentChunk(
                id=str(uuid.uuid4()),
                document_id=doc.id,
                chunk_index=cp.chunk_index,
                section_title=cp.section_title,
                clause_number=cp.clause_number,
                text_content=cp.text_content,
                meta_info=cp.meta_info,
                token_count=cp.token_count
            )
            db.add(chunk_record)

        source.documents_count = (source.documents_count or 0) + 1
        db.commit()

        logger.info(
            f"Successfully ingested '{doc.document_title}' with {len(chunk_payloads)} structure-aware chunks."
        )

        return {
            "status": "stored",
            "document_id": doc.id,
            "chunks_count": len(chunk_payloads)
        }

    def seed_mvp_knowledge_base(self, db: Session) -> Dict[str, Any]:
        """Seed verified MVP documents into the database."""
        results = []
        stored_total = 0
        skipped_total = 0
        chunks_total = 0

        for doc_item in MVP_REGULATORY_DOCUMENTS:
            res = self.ingest_document(doc_item, db)
            results.append(res)
            if res["status"] == "stored":
                stored_total += 1
                chunks_total += res["chunks_count"]
            else:
                skipped_total += 1

        return {
            "total_documents": len(MVP_REGULATORY_DOCUMENTS),
            "stored_new": stored_total,
            "skipped_duplicates": skipped_total,
            "total_chunks_created": chunks_total
        }


ingestion_pipeline = IngestionPipeline()
