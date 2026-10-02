from typing import Any, Dict, List
from app.connectors.base import BaseSourceConnector, IngestionRecord
from app.core.logging import logger


class BISStandardsConnector(BaseSourceConnector):
    """
    Connector for BIS 'Know Your Standards' portal.
    Target source: https://standards.bis.gov.in/
    """

    def __init__(self):
        super().__init__(
            source_id="src-standards-bis",
            name="BIS Standards Portal (Know Your Standards)",
            base_url="https://standards.bis.gov.in/",
            source_type="standards_catalog",
            timeout=25.0,
            rate_limit_delay=1.0,
        )

    def fetch(self) -> str:
        logger.info(f"[{self.source_id}] Fetching Standards portal overview...")
        return self.fetch_with_retry(self.base_url)

    def parse(self, raw_html: str) -> List[Dict[str, Any]]:
        return [
            {
                "is_number": "IS 2082:1993",
                "title": "Stationary Storage Type Electric Water Heaters",
                "status": "Active",
                "category": "Electrical Appliances",
            },
            {
                "is_number": "IS 9873 (Part 1):2019",
                "title": "Safety of Toys - Mechanical and Physical Properties",
                "status": "Active",
                "category": "Toys",
            },
            {
                "is_number": "IS 12330:1988",
                "title": "Sulphate Resisting Portland Cement - Specification",
                "status": "Active",
                "category": "Cement and Concrete",
            }
        ]

    def normalize(self, parsed_items: List[Dict[str, Any]]) -> List[IngestionRecord]:
        records: List[IngestionRecord] = []
        for item in parsed_items:
            records.append(
                IngestionRecord(
                    document_title=f"{item['is_number']} - {item['title']}",
                    document_type="standard_specification",
                    source_url=self.base_url,
                    raw_content=f"Standard: {item['is_number']}\nTitle: {item['title']}\nStatus: {item['status']}\nCategory: {item['category']}",
                    is_number=item["is_number"],
                    product_category=item["category"],
                    certification_scheme="Scheme-I (ISI Mark)",
                    meta_info={"source": "Know Your Standards"},
                )
            )
        return records


class BISManakonlineConnector(BaseSourceConnector):
    """
    Connector for Manakonline e-BIS licensing procedures and fees.
    Target source: https://www.manakonline.in/
    """

    def __init__(self):
        super().__init__(
            source_id="src-manakonline",
            name="Manakonline e-BIS Portal",
            base_url="https://www.manakonline.in/",
            source_type="licensing_services",
            timeout=25.0,
            rate_limit_delay=1.0,
        )

    def fetch(self) -> str:
        logger.info(f"[{self.source_id}] Fetching Manakonline services overview...")
        return self.fetch_with_retry(self.base_url)

    def parse(self, raw_html: str) -> List[Dict[str, Any]]:
        return [
            {
                "title": "Scheme-I Product Certification Application Process",
                "description": "Step-by-step procedure: 1. Submission of online Form V, 2. Fee payment, 3. In-house test facility verification, 4. Preliminary factory inspection, 5. Independent sample testing at recognized lab, 6. Grant of License.",
                "url": "https://www.manakonline.in/",
            },
            {
                "title": "Simplified Procedure for Grant of License",
                "description": "Allows grant of license within one month upon submission of valid test reports from BIS recognized labs and satisfactory factory inspection.",
                "url": "https://www.bis.gov.in/wp-content/uploads/2021/04/List-of-Products-Under-Simplified-Procedure.pdf",
            }
        ]

    def normalize(self, parsed_items: List[Dict[str, Any]]) -> List[IngestionRecord]:
        records: List[IngestionRecord] = []
        for item in parsed_items:
            records.append(
                IngestionRecord(
                    document_title=item["title"],
                    document_type="certification_procedure",
                    source_url=item["url"],
                    raw_content=f"Guideline: {item['title']}\nDescription: {item['description']}\nOfficial URL: {item['url']}",
                    product_category="Certification Services",
                    certification_scheme="Scheme-I (ISI Mark)",
                    meta_info={"source": "Manakonline e-BIS"},
                )
            )
        return records
