import pytest
from app.connectors.base import IngestionRecord
from app.connectors.registry import connector_registry
from app.connectors.bis_scheme1_connector import BISScheme1Connector
from app.connectors.bis_upcoming_qco_connector import BISUpcomingQCOConnector
from app.connectors.bis_lims_connector import BISLimsConnector
from app.db.session import SessionLocal
from app.db.models import Document, Source


def test_connector_registry_initialization():
    connectors = connector_registry.list_connectors()
    assert len(connectors) >= 4
    source_ids = [c["source_id"] for c in connectors]
    assert "src-bis-scheme-1" in source_ids
    assert "src-bis-scheme-2" in source_ids
    assert "src-bis-upcoming-qco" in source_ids
    assert "src-bis-lims" in source_ids


def test_scheme1_parsing_and_normalization():
    connector = BISScheme1Connector()
    sample_html = """
    <table>
        <tr><th>Sr No.</th><th>IS No.</th><th>Product</th><th>Details</th></tr>
        <tr><td>1.</td><td>IS 2082:1993</td><td>Stationary Storage Type Electric Water Heaters</td><td>Electrical Appliances QCO</td></tr>
        <tr><td>2.</td><td>IS 9873 (Part 1):2019</td><td>Safety of Toys</td><td>Toys QCO 2020</td></tr>
    </table>
    """
    parsed = connector.parse(sample_html)
    assert len(parsed) == 2
    assert parsed[0]["is_number"] == "IS 2082:1993"
    assert parsed[1]["is_number"] == "IS 9873 (Part 1):2019"

    records = connector.normalize(parsed)
    assert len(records) == 2
    assert records[0].product_category == "Domestic Electrical Appliances"
    assert records[1].product_category == "Toys and Children Products"
    assert records[0].content_hash is not None


def test_upcoming_qco_parsing():
    connector = BISUpcomingQCOConnector()
    sample_html = """
    <table>
        <tr><th>Sr. No.</th><th>Ministry</th><th>Product</th><th>Indian Standard</th><th>Enforcement date</th></tr>
        <tr><td>1</td><td>DPIIT</td><td>Linear Alkyl Benzene</td><td>IS 12795:2020</td><td>30 September 2026</td></tr>
    </table>
    """
    parsed = connector.parse(sample_html)
    assert len(parsed) == 1
    assert parsed[0]["standard"] == "IS 12795:2020"

    records = connector.normalize(parsed)
    assert len(records) == 1
    assert records[0].effective_date == "30 September 2026"


def test_lims_connector():
    connector = BISLimsConnector()
    parsed = connector.parse("<html></html>")
    assert len(parsed) >= 4
    records = connector.normalize(parsed)
    assert len(records) >= 4
    validated = connector.validate(records)
    assert len(validated) == len(records)


def test_deduplication_and_storage():
    db = SessionLocal()
    try:
        connector = BISLimsConnector()
        parsed = connector.parse("<html></html>")
        records = connector.normalize(parsed)

        # First store
        result1 = connector.store(records, db)
        assert result1["new_stored"] >= 0

        # Immediate second store should detect duplicates via content_hash
        result2 = connector.store(records, db)
        assert result2["new_stored"] == 0
        assert result2["skipped_duplicates"] == len(records)
    finally:
        db.close()
