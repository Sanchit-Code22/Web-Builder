import abc
import hashlib
import time
from datetime import datetime
from typing import Any, Dict, List, Optional
import httpx
from sqlalchemy.orm import Session
from app.core.logging import logger
from app.db.models import Source, Document, IndianStandard, QualityControlOrder


class IngestionRecord:
    def __init__(
        self,
        document_title: str,
        document_type: str,
        source_url: str,
        raw_content: str,
        is_number: Optional[str] = None,
        qco_number: Optional[str] = None,
        product_category: Optional[str] = None,
        certification_scheme: Optional[str] = None,
        publication_date: Optional[str] = None,
        effective_date: Optional[str] = None,
        meta_info: Optional[Dict[str, Any]] = None,
    ):
        self.document_title = document_title
        self.document_type = document_type
        self.source_url = source_url
        self.raw_content = raw_content
        self.is_number = is_number
        self.qco_number = qco_number
        self.product_category = product_category
        self.certification_scheme = certification_scheme
        self.publication_date = publication_date
        self.effective_date = effective_date
        self.meta_info = meta_info or {}
        self.content_hash = hashlib.sha256(raw_content.encode("utf-8")).hexdigest()


class BaseSourceConnector(abc.ABC):
    """
    Standard Base Connector Interface for all Official BIS Data Sources.
    Ensures safe, polite, traceable, and incremental document ingestion.
    """

    def __init__(
        self,
        source_id: str,
        name: str,
        base_url: str,
        source_type: str,
        timeout: float = 20.0,
        rate_limit_delay: float = 1.0,
        max_retries: int = 3,
    ):
        self.source_id = source_id
        self.name = name
        self.base_url = base_url
        self.source_type = source_type
        self.timeout = timeout
        self.rate_limit_delay = rate_limit_delay
        self.max_retries = max_retries

        self.last_sync_timestamp: Optional[datetime] = None
        self.last_status: str = "idle"
        self.last_status_message: str = "Not synced yet"
        self.total_fetched: int = 0
        self.total_stored: int = 0
        self.total_skipped: int = 0

    def get_http_client(self) -> httpx.Client:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 "
                "(BIS-Standards-Copilot-Research/1.0; SIH 2026 PS 26107)"
            ),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }
        cookies = {"qtrans_front_language": "en"}
        return httpx.Client(
            headers=headers,
            cookies=cookies,
            timeout=self.timeout,
            follow_redirects=True,
            verify=False,
        )

    def fetch_with_retry(self, url: str) -> str:
        """Fetch URL content with exponential backoff and rate limiting."""
        time.sleep(self.rate_limit_delay)
        last_exception = None

        with self.get_http_client() as client:
            for attempt in range(1, self.max_retries + 1):
                try:
                    logger.info(f"[{self.source_id}] Fetching {url} (attempt {attempt}/{self.max_retries})")
                    response = client.get(url)
                    response.raise_for_status()
                    return response.text
                except Exception as exc:
                    last_exception = exc
                    logger.warning(
                        f"[{self.source_id}] Attempt {attempt} failed for {url}: {exc}"
                    )
                    time.sleep(attempt * 2)

        raise RuntimeError(
            f"Failed to fetch {url} after {self.max_retries} attempts: {last_exception}"
        )

    @abc.abstractmethod
    def fetch(self) -> Any:
        """Fetch raw documents or payloads from official source."""
        pass

    @abc.abstractmethod
    def parse(self, raw_data: Any) -> List[Dict[str, Any]]:
        """Parse raw content (HTML/JSON/PDF) into structured item dictionaries."""
        pass

    @abc.abstractmethod
    def normalize(self, parsed_items: List[Dict[str, Any]]) -> List[IngestionRecord]:
        """Normalize parsed items into validated IngestionRecord objects."""
        pass

    def validate(self, records: List[IngestionRecord]) -> List[IngestionRecord]:
        """Validate records for required regulatory fields and consistency."""
        valid_records = []
        for r in records:
            if not r.document_title or not r.source_url:
                logger.warning(f"[{self.source_id}] Skipping invalid record: missing title or URL.")
                self.total_skipped += 1
                continue
            valid_records.append(r)
        return valid_records

    def store(self, records: List[IngestionRecord], db: Session) -> Dict[str, int]:
        """
        Store validated records in database.
        Checks content_hash to prevent duplicate ingestion or silent overwrites.
        """
        # Ensure source record exists
        source_row = db.query(Source).filter(Source.name == self.name).first()
        if not source_row:
            source_row = Source(
                id=self.source_id,
                name=self.name,
                base_url=self.base_url,
                source_type=self.source_type,
                description=f"Automated connector for {self.name}",
                sync_status="syncing",
            )
            db.add(source_row)
            db.commit()

        stored_count = 0
        skipped_count = 0

        for rec in records:
            existing = (
                db.query(Document)
                .filter(Document.content_hash == rec.content_hash)
                .first()
            )
            if existing:
                skipped_count += 1
                continue

            doc = Document(
                source_id=source_row.id,
                document_title=rec.document_title,
                document_type=rec.document_type,
                source_url=rec.source_url,
                is_number=rec.is_number,
                qco_number=rec.qco_number,
                product_category=rec.product_category,
                certification_scheme=rec.certification_scheme,
                publication_date=rec.publication_date,
                effective_date=rec.effective_date,
                content_hash=rec.content_hash,
                verification_status="verified",
                raw_content=rec.raw_content,
            )
            db.add(doc)

            # Also update structured IndianStandard table if applicable
            if rec.is_number:
                std_exists = (
                    db.query(IndianStandard)
                    .filter(IndianStandard.is_number == rec.is_number)
                    .first()
                )
                if not std_exists:
                    std = IndianStandard(
                        is_number=rec.is_number,
                        title=rec.document_title,
                        product_category=rec.product_category or "General",
                        status="Active",
                        publication_year=rec.publication_date or "Published",
                        official_url=rec.source_url,
                    )
                    db.add(std)

            # Update structured QCO table if applicable
            if rec.qco_number and rec.is_number:
                qco_exists = (
                    db.query(QualityControlOrder)
                    .filter(QualityControlOrder.qco_title == rec.qco_number)
                    .first()
                )
                if not qco_exists:
                    qco = QualityControlOrder(
                        qco_title=rec.qco_number,
                        notification_number=rec.meta_info.get("notification_no", ""),
                        product_category=rec.product_category or "Regulated Product",
                        issuing_ministry=rec.meta_info.get("ministry", "Government of India"),
                        effective_date=rec.effective_date or "Enforced",
                        is_numbers=[rec.is_number],
                        official_url=rec.source_url,
                    )
                    db.add(qco)

            stored_count += 1

        source_row.last_synced_at = datetime.utcnow()
        source_row.sync_status = "success"
        source_row.documents_count = (source_row.documents_count or 0) + stored_count
        source_row.sync_message = (
            f"Successfully synced: {stored_count} new stored, {skipped_count} unchanged."
        )
        db.commit()

        self.last_sync_timestamp = source_row.last_synced_at
        self.last_status = "success"
        self.last_status_message = source_row.sync_message
        self.total_stored += stored_count
        self.total_skipped += skipped_count

        return {"new_stored": stored_count, "skipped_duplicates": skipped_count}

    def sync(self, db: Session) -> Dict[str, Any]:
        """Execute full connector lifecycle."""
        try:
            logger.info(f"Starting sync for [{self.name}]")
            raw_data = self.fetch()
            parsed = self.parse(raw_data)
            normalized = self.normalize(parsed)
            validated = self.validate(normalized)
            stats = self.store(validated, db)
            return {
                "source": self.name,
                "status": "success",
                "total_fetched": len(normalized),
                "new_stored": stats["new_stored"],
                "skipped": stats["skipped_duplicates"],
            }
        except Exception as e:
            logger.error(f"Sync failed for [{self.name}]: {e}", exc_info=True)
            self.last_status = "failed"
            self.last_status_message = str(e)
            return {
                "source": self.name,
                "status": "failed",
                "error": str(e),
            }

    def report_status(self) -> Dict[str, Any]:
        """Telemetry reporting for administrative dashboard."""
        return {
            "source_id": self.source_id,
            "name": self.name,
            "base_url": self.base_url,
            "source_type": self.source_type,
            "last_synced_at": (
                self.last_sync_timestamp.isoformat()
                if self.last_sync_timestamp
                else None
            ),
            "status": self.last_status,
            "message": self.last_status_message,
            "metrics": {
                "total_stored": self.total_stored,
                "total_skipped": self.total_skipped,
            },
        }
