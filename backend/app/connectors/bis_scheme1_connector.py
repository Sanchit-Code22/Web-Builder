from typing import Any, Dict, List
from bs4 import BeautifulSoup
from app.connectors.base import BaseSourceConnector, IngestionRecord
from app.core.logging import logger


class BISScheme1Connector(BaseSourceConnector):
    """
    Connector for BIS Scheme-I (ISI Mark) Compulsory Product Certification.
    Target source: https://www.bis.gov.in/product-certification/products-under-compulsory-certification/scheme-1/
    """

    def __init__(self):
        super().__init__(
            source_id="src-bis-scheme-1",
            name="BIS Scheme-I Compulsory Certification (ISI Mark)",
            base_url="https://www.bis.gov.in/product-certification/products-under-compulsory-certification/scheme-1/?lang=en",
            source_type="scheme_1",
            timeout=25.0,
            rate_limit_delay=1.0,
        )

    def fetch(self) -> str:
        logger.info(f"[{self.source_id}] Fetching Scheme-I official catalog...")
        return self.fetch_with_retry(self.base_url)

    def parse(self, raw_html: str) -> List[Dict[str, Any]]:
        soup = BeautifulSoup(raw_html, "html.parser")
        tables = soup.find_all("table")
        parsed_items: List[Dict[str, Any]] = []

        if not tables:
            logger.warning(f"[{self.source_id}] No tables detected on Scheme-I page.")
            return parsed_items

        # Scheme-I table has: ['Sr No.', 'IS No.', 'Product', 'For Notification Details...']
        primary_table = tables[0]
        rows = primary_table.find_all("tr")

        for row in rows[1:]:  # skip header
            cols = [td.get_text(strip=True) for td in row.find_all(["td", "th"])]
            if len(cols) >= 3 and cols[1]:
                is_no = cols[1]
                product_name = cols[2]
                notification_info = cols[3] if len(cols) > 3 else ""

                # Extract link if present in notification column
                notif_link = None
                link_tag = row.find("a", href=True)
                if link_tag:
                    notif_link = link_tag["href"]

                parsed_items.append({
                    "is_number": is_no,
                    "product_name": product_name,
                    "notification": notification_info,
                    "notification_url": notif_link or self.base_url,
                })

        logger.info(f"[{self.source_id}] Parsed {len(parsed_items)} items from Scheme-I table.")
        return parsed_items

    def normalize(self, parsed_items: List[Dict[str, Any]]) -> List[IngestionRecord]:
        records: List[IngestionRecord] = []

        for item in parsed_items:
            is_no = item["is_number"].strip()
            product = item["product_name"].strip()
            notif = item["notification"].strip()
            notif_url = item["notification_url"]

            # Derive category heuristic based on standard or product title
            category = "Industrial & Consumer Goods"
            p_lower = product.lower()
            if any(k in p_lower for k in ["cement", "concrete"]):
                category = "Cement and Concrete"
            elif any(k in p_lower for k in ["water heater", "geyser", "electric", "appliance", "iron", "toaster"]):
                category = "Domestic Electrical Appliances"
            elif any(k in p_lower for k in ["toy", "doll"]):
                category = "Toys and Children Products"
            elif any(k in p_lower for k in ["steel", "iron", "rebar"]):
                category = "Steel and Iron Products"
            elif any(k in p_lower for k in ["chemical", "acid", "gas"]):
                category = "Chemicals and Petrochemicals"

            doc_title = f"{is_no} - {product}"
            raw_text = (
                f"Standard: {is_no}\n"
                f"Product: {product}\n"
                f"Regulatory Scheme: Scheme-I (ISI Mark - Mandatory Conformity Assessment)\n"
                f"Category: {category}\n"
                f"QCO Notification Details: {notif if notif else 'Mandatory under relevant QCO'}\n"
                f"Official Source URL: {notif_url}"
            )

            records.append(
                IngestionRecord(
                    document_title=doc_title,
                    document_type="standard_qco_mapping",
                    source_url=notif_url,
                    raw_content=raw_text,
                    is_number=is_no,
                    qco_number=notif[:100] if notif else "BIS Compulsory Certification Order",
                    product_category=category,
                    certification_scheme="Scheme-I (ISI Mark)",
                    effective_date="Enforced / Mandatory",
                    meta_info={
                        "product_name": product,
                        "notification_raw": notif,
                        "source": "BIS Official Portal - Scheme-I",
                    },
                )
            )

        return records
