from typing import Any, Dict, List
from bs4 import BeautifulSoup
from app.connectors.base import BaseSourceConnector, IngestionRecord
from app.core.logging import logger


class BISUpcomingQCOConnector(BaseSourceConnector):
    """
    Connector for Upcoming Quality Control Orders (QCOs) Notified & Due for Implementation.
    Target source: https://www.bis.gov.in/upcoming-qcos-notified-and-due-for-implementation/
    """

    def __init__(self):
        super().__init__(
            source_id="src-bis-upcoming-qco",
            name="BIS Upcoming Quality Control Orders (QCOs)",
            base_url="https://www.bis.gov.in/upcoming-qcos-notified-and-due-for-implementation/?lang=en",
            source_type="upcoming_qcos",
            timeout=25.0,
            rate_limit_delay=1.0,
        )

    def fetch(self) -> str:
        logger.info(f"[{self.source_id}] Fetching upcoming QCOs catalog...")
        return self.fetch_with_retry(self.base_url)

    def parse(self, raw_html: str) -> List[Dict[str, Any]]:
        soup = BeautifulSoup(raw_html, "html.parser")
        tables = soup.find_all("table")
        parsed_items: List[Dict[str, Any]] = []

        if not tables:
            return parsed_items

        # Headers: ['Sr. No.', 'Ministry/ Department', 'Product', 'Indian Standard', 'Enforcement date']
        table = tables[0]
        rows = table.find_all("tr")

        for row in rows[1:]:
            cols = [td.get_text(strip=True) for td in row.find_all(["td", "th"])]
            if len(cols) >= 4:
                # Handle possible missing sr no column
                ministry = cols[0] if len(cols) == 4 else cols[1]
                product = cols[1] if len(cols) == 4 else cols[2]
                standard = cols[2] if len(cols) == 4 else cols[3]
                enforcement_date = cols[3] if len(cols) == 4 else (cols[4] if len(cols) > 4 else "Notified")

                parsed_items.append({
                    "ministry": ministry,
                    "product": product,
                    "standard": standard,
                    "enforcement_date": enforcement_date,
                })

        logger.info(f"[{self.source_id}] Parsed {len(parsed_items)} upcoming QCO items.")
        return parsed_items

    def normalize(self, parsed_items: List[Dict[str, Any]]) -> List[IngestionRecord]:
        records: List[IngestionRecord] = []

        for item in parsed_items:
            ministry = item["ministry"].strip()
            product = item["product"].strip()
            is_no = item["standard"].strip()
            enf_date = item["enforcement_date"].strip()

            doc_title = f"Upcoming QCO: {product} ({is_no}) - Effective {enf_date}"
            raw_text = (
                f"Quality Control Order Status: Upcoming / Due for Implementation\n"
                f"Issuing Ministry / Department: {ministry}\n"
                f"Product: {product}\n"
                f"Applicable Indian Standard: {is_no}\n"
                f"Mandatory Enforcement Date: {enf_date}\n"
                f"Official Source URL: {self.base_url}"
            )

            records.append(
                IngestionRecord(
                    document_title=doc_title,
                    document_type="upcoming_qco_notification",
                    source_url=self.base_url,
                    raw_content=raw_text,
                    is_number=is_no,
                    qco_number=f"{ministry} QCO for {product}",
                    product_category="Upcoming Mandate",
                    certification_scheme="Scheme-I (ISI Mark)",
                    effective_date=enf_date,
                    meta_info={
                        "issuing_ministry": ministry,
                        "product_name": product,
                        "enforcement_date": enf_date,
                        "source": "BIS Upcoming QCOs Portal",
                    },
                )
            )

        return records
