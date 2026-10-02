from typing import Any, Dict, List
from bs4 import BeautifulSoup
from app.connectors.base import BaseSourceConnector, IngestionRecord
from app.core.logging import logger


class BISScheme2Connector(BaseSourceConnector):
    """
    Connector for BIS Scheme-II (Compulsory Registration Scheme - CRS).
    Target source: https://www.bis.gov.in/product-certification/products-under-compulsory-certification/scheme-ii-registration-scheme/
    """

    def __init__(self):
        super().__init__(
            source_id="src-bis-scheme-2",
            name="BIS Scheme-II Compulsory Registration Scheme (CRS)",
            base_url="https://www.bis.gov.in/product-certification/products-under-compulsory-certification/scheme-ii-registration-scheme/?lang=en",
            source_type="scheme_2_crs",
            timeout=25.0,
            rate_limit_delay=1.0,
        )

    def fetch(self) -> str:
        logger.info(f"[{self.source_id}] Fetching Scheme-II CRS catalog...")
        return self.fetch_with_retry(self.base_url)

    def parse(self, raw_html: str) -> List[Dict[str, Any]]:
        soup = BeautifulSoup(raw_html, "html.parser")
        tables = soup.find_all("table")
        parsed_items: List[Dict[str, Any]] = []

        if not tables:
            return parsed_items

        # Headers: ['Sl. No.', 'IS No.', 'Title', 'Product Category', 'Notification']
        table = tables[0]
        rows = table.find_all("tr")

        for row in rows[1:]:
            cols = [td.get_text(strip=True) for td in row.find_all(["td", "th"])]
            if len(cols) >= 3 and cols[1]:
                is_no = cols[1]
                title = cols[2] if len(cols) > 2 else ""
                prod_cat = cols[3] if len(cols) > 3 else "Electronics & IT Goods"
                notif = cols[4] if len(cols) > 4 else "MeitY Compulsory Registration Order"

                parsed_items.append({
                    "is_number": is_no,
                    "title": title,
                    "product_category": prod_cat,
                    "notification": notif,
                })

        logger.info(f"[{self.source_id}] Parsed {len(parsed_items)} items from Scheme-II table.")
        return parsed_items

    def normalize(self, parsed_items: List[Dict[str, Any]]) -> List[IngestionRecord]:
        records: List[IngestionRecord] = []

        for item in parsed_items:
            is_no = item["is_number"].strip()
            title = item["title"].strip()
            cat = item["product_category"].strip()
            notif = item["notification"].strip()

            doc_title = f"{is_no} - {cat} ({title[:60]}...)"
            raw_text = (
                f"Standard: {is_no}\n"
                f"Title: {title}\n"
                f"Product Category: {cat}\n"
                f"Regulatory Scheme: Compulsory Registration Scheme (CRS / Scheme-II)\n"
                f"Governing Order: {notif}\n"
                f"Official Source URL: {self.base_url}"
            )

            records.append(
                IngestionRecord(
                    document_title=doc_title,
                    document_type="crs_standard_mapping",
                    source_url=self.base_url,
                    raw_content=raw_text,
                    is_number=is_no,
                    qco_number=notif[:120] if notif else "MeitY CRO",
                    product_category="Electronics & IT Goods",
                    certification_scheme="Compulsory Registration Scheme (CRS)",
                    effective_date="Enforced / Mandatory",
                    meta_info={
                        "category_detail": cat,
                        "standard_title": title,
                        "order_detail": notif,
                        "source": "BIS Official Portal - Scheme-II CRS",
                    },
                )
            )

        return records
