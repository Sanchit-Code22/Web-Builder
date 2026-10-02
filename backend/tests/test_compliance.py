import pytest
from app.compliance.engine import compliance_engine
from app.schemas.compliance import ComplianceCheckRequest
from app.db.session import SessionLocal


def test_compliance_geyser_domestic():
    db = SessionLocal()
    try:
        req = ComplianceCheckRequest(
            product_name="Electric storage geyser",
            manufacturer_location="India",
            intended_market="India",
            product_variant="25 Litres, 2000W storage type",
            intended_use="Household hot water supply"
        )
        res = compliance_engine.evaluate_compliance(req, db)

        assert "IS 2082:1993" in res.identified_standards
        assert "Scheme-I (ISI Mark - Mandatory Conformity Assessment)" in res.certification_scheme
        assert res.effective_date == "Enforced / Mandatory"
        assert res.confidence == "high"
        assert len(res.evidence) > 0
        assert len(res.next_steps) >= 3
    finally:
        db.close()


def test_compliance_geyser_export_exemption():
    db = SessionLocal()
    try:
        req = ComplianceCheckRequest(
            product_name="Electric water heater",
            manufacturer_location="India",
            intended_market="Germany",  # Solely for export
            product_variant="2000W 50L",
        )
        res = compliance_engine.evaluate_compliance(req, db)

        assert "Exempted" in res.certification_scheme
        assert "export" in res.certification_scheme.lower()
        assert res.confidence == "high"
    finally:
        db.close()


def test_compliance_toy_foreign_manufacturer():
    db = SessionLocal()
    try:
        req = ComplianceCheckRequest(
            product_name="Plastic toy car",
            manufacturer_location="Vietnam",
            intended_market="India",
            product_variant="Battery operated electric motor",
        )
        res = compliance_engine.evaluate_compliance(req, db)

        assert "IS 9873 (Part 1):2019" in res.identified_standards
        assert "IS 15644:2006 (Safety of Electric Toys)" in res.identified_standards
        assert "Foreign Manufacturers Certification Scheme (FMCS" in res.certification_scheme
        assert res.effective_date == "01-01-2021"
    finally:
        db.close()


def test_compliance_toy_handicraft_exemption():
    db = SessionLocal()
    try:
        req = ComplianceCheckRequest(
            product_name="Handmade wooden doll",
            manufacturer_location="India",
            intended_market="India",
            product_variant="Handicraft artisan made wooden puppet",
            intended_use="Traditional handicraft"
        )
        res = compliance_engine.evaluate_compliance(req, db)

        assert "Exempted" in res.certification_scheme
        assert "Handicraft" in res.certification_scheme
    finally:
        db.close()


def test_compliance_electronics_crs():
    db = SessionLocal()
    try:
        req = ComplianceCheckRequest(
            product_name="Laptop computer",
            manufacturer_location="India",
            intended_market="India",
            product_variant="65W USB-PD adapter with lithium battery",
        )
        res = compliance_engine.evaluate_compliance(req, db)

        assert "IS/IEC 62368-1:2023" in res.identified_standards
        assert "Compulsory Registration Scheme (CRS" in res.certification_scheme
        assert res.confidence == "high"
        assert any("crsbis.in" in step for step in res.next_steps)
    finally:
        db.close()


def test_compliance_missing_information_detection():
    db = SessionLocal()
    try:
        # User provides generic product name without variant details
        req = ComplianceCheckRequest(
            product_name="water heater",
            manufacturer_location="India",
            intended_market="India",
            product_variant=None,
        )
        res = compliance_engine.evaluate_compliance(req, db)

        assert len(res.missing_information) > 0
        assert res.confidence == "medium"
    finally:
        db.close()


def test_compliance_unknown_product():
    db = SessionLocal()
    try:
        req = ComplianceCheckRequest(
            product_name="Quantum graviton sensor 9000",
            manufacturer_location="India",
            intended_market="India",
        )
        res = compliance_engine.evaluate_compliance(req, db)

        assert res.confidence == "insufficient_evidence"
        assert res.certification_scheme is None
        assert len(res.missing_information) > 0
        assert len(res.identified_standards) == 0
    finally:
        db.close()
