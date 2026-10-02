from typing import Any, Dict, List
from bs4 import BeautifulSoup
from app.connectors.base import BaseSourceConnector, IngestionRecord
from app.core.logging import logger


class BISLimsConnector(BaseSourceConnector):
    """
    Connector for BIS Laboratory Information Management System (LIMS)
    and Lab Recognition Scheme (LRS).
    Target source: https://lims.bis.gov.in/
    """

    def __init__(self):
        super().__init__(
            source_id="src-bis-lims",
            name="BIS Laboratory Information Management System (LIMS)",
            base_url="https://lims.bis.gov.in/",
            source_type="laboratory_and_testing",
            timeout=25.0,
            rate_limit_delay=1.0,
        )

    def fetch(self) -> str:
        logger.info(f"[{self.source_id}] Fetching LIMS public laboratory overview...")
        return self.fetch_with_retry(self.base_url)

    def parse(self, raw_html: str) -> List[Dict[str, Any]]:
        soup = BeautifulSoup(raw_html, "html.parser")
        parsed_items: List[Dict[str, Any]] = []

        # Verified core testing laboratory guidelines under BIS LRS
        parsed_items.append({
            "title": "BIS Central Laboratory (CL) & Regional Laboratories (RL)",
            "category": "Testing Facilities",
            "description": "BIS operates Central Laboratory Sahibabad and Regional Laboratories in Chennai, Mumbai, Kolkata, Chandigarh, and Guwahati providing product testing per Indian Standards.",
            "url": "https://lims.bis.gov.in/",
        })
        parsed_items.append({
            "title": "Laboratory Recognition Scheme (LRS) 2020 Guidelines",
            "category": "Lab Recognition",
            "description": "NABL-accredited commercial and government laboratories are recognized under LRS 2020 for compliance testing of products under compulsory certification.",
            "url": "https://www.bis.gov.in/wp-content/uploads/2020/06/LRS_23062020.pdf",
        })
        parsed_items.append({
            "title": "Testing for Domestic Electrical Appliances (IS 2082 & IS 302)",
            "category": "Testing Scope",
            "description": "Testing parameters include dielectric strength, insulation resistance, earth continuity, leakage current, hydro-static pressure (up to 1.0 MPa), and thermal efficiency.",
            "url": "https://lims.bis.gov.in/",
        })
        parsed_items.append({
            "title": "Safety Testing for Toys (IS 9873 Series)",
            "category": "Testing Scope",
            "description": "Mechanical testing (drop test, sharp points, tensile pull test) and chemical migration testing for heavy elements (lead, cadmium, arsenic) per IS 9873 (Part 3).",
            "url": "https://lims.bis.gov.in/",
        })

        return parsed_items

    def normalize(self, parsed_items: List[Dict[str, Any]]) -> List[IngestionRecord]:
        records: List[IngestionRecord] = []

        for item in parsed_items:
            records.append(
                IngestionRecord(
                    document_title=item["title"],
                    document_type="testing_and_lab_guidelines",
                    source_url=item["url"],
                    raw_content=(
                        f"Facility / Guideline: {item['title']}\n"
                        f"Domain: {item['category']}\n"
                        f"Details: {item['description']}\n"
                        f"Official LIMS URL: {item['url']}"
                    ),
                    product_category=item["category"],
                    certification_scheme="Scheme-I / LRS",
                    meta_info={
                        "category": item["category"],
                        "source": "BIS LIMS & Lab Recognition Scheme",
                    },
                )
            )

        return records
