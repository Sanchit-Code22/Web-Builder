from datetime import date, datetime
from typing import Dict, Any, List, Optional
from pydantic import BaseModel


class ComplianceRuleResult:
    def __init__(
        self,
        rule_id: str,
        rule_version: str,
        is_matched: bool,
        identified_standards: List[str],
        potential_qcos: List[str],
        certification_scheme: Optional[str],
        effective_date: Optional[str],
        is_enforced: bool,
        evidence: List[Dict[str, Any]],
        missing_information: List[str],
        clarification_questions: List[str],
        next_steps: List[str],
        confidence: str,
        notes: str,
    ):
        self.rule_id = rule_id
        self.rule_version = rule_version
        self.is_matched = is_matched
        self.identified_standards = identified_standards
        self.potential_qcos = potential_qcos
        self.certification_scheme = certification_scheme
        self.effective_date = effective_date
        self.is_enforced = is_enforced
        self.evidence = evidence
        self.missing_information = missing_information
        self.clarification_questions = clarification_questions
        self.next_steps = next_steps
        self.confidence = confidence
        self.notes = notes


class ComplianceRule:
    """
    Abstract rule structure for deterministic regulatory checks.
    """
    def __init__(
        self,
        rule_id: str,
        rule_version: str,
        domain_name: str,
        target_keywords: List[str],
        source_order: str,
        source_url: str,
    ):
        self.rule_id = rule_id
        self.rule_version = rule_version
        self.domain_name = domain_name
        self.target_keywords = target_keywords
        self.source_order = source_order
        self.source_url = source_url

    def applies_to_product(self, product_name: str) -> bool:
        p_lower = product_name.lower()
        return any(k in p_lower for k in self.target_keywords)

    def evaluate(
        self,
        product_name: str,
        manufacturer_location: str,
        intended_market: str,
        product_variant: Optional[str] = None,
        intended_use: Optional[str] = None,
    ) -> ComplianceRuleResult:
        raise NotImplementedError


class WaterHeaterComplianceRule(ComplianceRule):
    def __init__(self):
        super().__init__(
            rule_id="RULE-DOMESTIC-GEYSER-001",
            rule_version="1.2.0",
            domain_name="Domestic Electrical Appliances",
            target_keywords=["geyser", "water heater", "immersion heater", "storage water heater"],
            source_order="Electrical Appliances (Quality Control) Order, 2023",
            source_url="https://www.bis.gov.in/product-certification/products-under-compulsory-certification/",
        )

    def evaluate(
        self,
        product_name: str,
        manufacturer_location: str,
        intended_market: str,
        product_variant: Optional[str] = None,
        intended_use: Optional[str] = None,
    ) -> ComplianceRuleResult:
        missing_info = []
        clarification_questions = []

        is_export_only = intended_market.strip().lower() not in ["india", "domestic", "all"]
        is_foreign_mfr = manufacturer_location.strip().lower() not in ["india", "domestic"]

        # Scope and variant analysis
        variant_str = (product_variant or "").lower()
        use_str = (intended_use or "").lower()

        # Check for storage vs instantaneous
        is_instantaneous = "instant" in variant_str or "instantaneous" in variant_str
        standards = ["IS 2082:1993", "IS 302-2-21"] if not is_instantaneous else ["IS 302-2-35", "IS 8978"]

        if not product_variant:
            missing_info.append("Product capacity (in Litres) and mounting configuration (vertical/horizontal)")
            clarification_questions.append("What is the storage capacity in litres (e.g., 10L, 15L, 25L)?")
            clarification_questions.append("Is this a storage type water heater or instantaneous type?")

        # Jurisdiction rule
        if is_export_only:
            scheme = "Exempted (Export Solely Exception under Order 4)"
            is_enforced = False
            notes = "Article manufactured domestically solely for export is exempt under Order 4 of Electrical Appliances QCO."
            confidence = "high"
        elif is_foreign_mfr:
            scheme = "Foreign Manufacturers Certification Scheme (FMCS / Scheme-I)"
            is_enforced = True
            notes = "Foreign manufacturers exporting to India must obtain BIS certification with physical factory inspection under FMCS."
            confidence = "high"
        else:
            scheme = "Scheme-I (ISI Mark - Mandatory Conformity Assessment)"
            is_enforced = True
            notes = "Domestic manufacturing requires compulsory ISI mark before sale or storage."
            confidence = "high" if product_variant else "medium"

        evidence = [
            {
                "rule_id": self.rule_id,
                "order": self.source_order,
                "source": "BIS Official Portal",
                "url": self.source_url,
                "clause": "Order 2 (Compulsory Use of Standard Mark)",
                "note": "Stationary storage type electric water heaters must comply with IS 2082:1993."
            }
        ]

        next_steps = [
            "Verify pressure rating: container must withstand minimum 1.0 MPa hydrostatic test pressure per IS 2082 Clause 4",
            "Establish in-house testing facility equipped with dielectric strength and standing loss test benches",
            "File online application on Manakonline e-BIS portal for grant of license under Scheme-I"
        ]

        return ComplianceRuleResult(
            rule_id=self.rule_id,
            rule_version=self.rule_version,
            is_matched=True,
            identified_standards=standards,
            potential_qcos=[self.source_order],
            certification_scheme=scheme,
            effective_date="Enforced / Mandatory",
            is_enforced=is_enforced,
            evidence=evidence,
            missing_information=missing_info,
            clarification_questions=clarification_questions,
            next_steps=next_steps,
            confidence=confidence,
            notes=notes,
        )


class ToysComplianceRule(ComplianceRule):
    def __init__(self):
        super().__init__(
            rule_id="RULE-TOYS-QCO-002",
            rule_version="2.0.1",
            domain_name="Toys and Children Products",
            target_keywords=["toy", "toys", "doll", "dolls", "action figure", "board game", "plaything"],
            source_order="Toys (Quality Control) Order, 2020",
            source_url="https://www.bis.gov.in/product-certification/products-under-compulsory-certification/",
        )

    def evaluate(
        self,
        product_name: str,
        manufacturer_location: str,
        intended_market: str,
        product_variant: Optional[str] = None,
        intended_use: Optional[str] = None,
    ) -> ComplianceRuleResult:
        missing_info = []
        clarification_questions = []

        is_export_only = intended_market.strip().lower() not in ["india", "domestic", "all"]
        is_foreign_mfr = manufacturer_location.strip().lower() not in ["india", "domestic"]

        variant_str = (product_variant or "").lower()
        use_str = (intended_use or "").lower()

        is_electric = any(k in variant_str or k in use_str for k in ["electric", "battery", "motor", "electronic"])
        standards = ["IS 9873 (Part 1):2019", "IS 9873 (Part 2)", "IS 9873 (Part 3)"]
        if is_electric:
            standards.append("IS 15644:2006 (Safety of Electric Toys)")

        if not product_variant:
            missing_info.append("Age group classification (under 36 months vs 36-168 months)")
            missing_info.append("Power source (mechanical vs battery/electric)")
            clarification_questions.append("Is this an electric/battery-operated toy or non-electric toy?")
            clarification_questions.append("What is the targeted age group of children for this toy?")

        # Check handicraft exemption
        is_handicraft = "handicraft" in variant_str or "artisan" in use_str

        if is_handicraft:
            scheme = "Exempted (Artisan / Handicraft Exemption subject to Development Commissioner registration)"
            is_enforced = False
            notes = "Artisans registered with Development Commissioner (Handicrafts) are exempt per DPIIT order."
            confidence = "high"
        elif is_export_only:
            scheme = "Exempted (Export Solely Exception)"
            is_enforced = False
            notes = "Manufactured solely for export markets."
            confidence = "high"
        elif is_foreign_mfr:
            scheme = "Foreign Manufacturers Certification Scheme (FMCS / Scheme-I)"
            is_enforced = True
            notes = "Foreign toy factories must undergo physical BIS audit before importing toys into India."
            confidence = "high"
        else:
            scheme = "Scheme-I (ISI Mark - Mandatory Conformity Assessment)"
            is_enforced = True
            notes = "Domestic toy manufacturers must obtain Scheme-I license."
            confidence = "high" if product_variant else "medium"

        evidence = [
            {
                "rule_id": self.rule_id,
                "order": self.source_order,
                "source": "DPIIT & BIS Official Portal",
                "url": self.source_url,
                "clause": "Order 2 (Compulsory Mark)",
                "effective_date": "01-01-2021",
                "note": "Mandatory since January 1, 2021 for all toys designed for children under 14 years."
            }
        ]

        next_steps = [
            "Perform safety testing at an NABL-accredited BIS-recognized laboratory for mechanical drop, torque, and flammability",
            "Verify chemical migration of heavy metals (Lead, Cadmium, Arsenic) per IS 9873 (Part 3)",
            "Submit Form V on Manakonline for factory inspection and license grant"
        ]

        return ComplianceRuleResult(
            rule_id=self.rule_id,
            rule_version=self.rule_version,
            is_matched=True,
            identified_standards=standards,
            potential_qcos=[self.source_order],
            certification_scheme=scheme,
            effective_date="01-01-2021",
            is_enforced=is_enforced,
            evidence=evidence,
            missing_information=missing_info,
            clarification_questions=clarification_questions,
            next_steps=next_steps,
            confidence=confidence,
            notes=notes,
        )


class ElectronicsCRSComplianceRule(ComplianceRule):
    def __init__(self):
        super().__init__(
            rule_id="RULE-MEITY-CRS-003",
            rule_version="3.1.0",
            domain_name="Electronics & IT Goods",
            target_keywords=["laptop", "tablet", "notebook", "adapter", "power adapter", "smart watch", "charger", "led tv"],
            source_order="Electronics and Information Technology Goods (Compulsory Registration) Order",
            source_url="https://www.crsbis.in/",
        )

    def evaluate(
        self,
        product_name: str,
        manufacturer_location: str,
        intended_market: str,
        product_variant: Optional[str] = None,
        intended_use: Optional[str] = None,
    ) -> ComplianceRuleResult:
        missing_info = []
        clarification_questions = []

        is_foreign_mfr = manufacturer_location.strip().lower() not in ["india", "domestic"]
        is_export_only = intended_market.strip().lower() not in ["india", "domestic", "all"]

        standards = ["IS/IEC 62368-1:2023", "IS 13252 (Part 1):2010"]
        if "battery" in (product_variant or "").lower():
            standards.append("IS 16046 (Part 1 & 2)")

        if not product_variant:
            missing_info.append("Input rated voltage (V) and power rating (Wattage)")
            clarification_questions.append("What is the input rated voltage and wattage specification?")

        if is_export_only:
            scheme = "Exempted (Export Exemption)"
            is_enforced = False
            notes = "Export goods exempt from MeitY CRO."
            confidence = "high"
        else:
            scheme = "Compulsory Registration Scheme (CRS / Scheme-II)"
            is_enforced = True
            notes = (
                "Regulated under MeitY CRO. Scheme-II does not require prior factory inspection. "
                "Requires submission of test report from BIS recognized lab within 90 days of issuance."
            )
            confidence = "high"

        evidence = [
            {
                "rule_id": self.rule_id,
                "order": self.source_order,
                "source": "MeitY & BIS CRS Portal",
                "url": self.source_url,
                "note": "Mandatory registration for IT equipment under Scheme-II."
            }
        ]

        next_steps = [
            "Submit sample to a BIS recognized laboratory in India for safety testing under IS/IEC 62368-1",
            "Obtain test report (valid for 90 days from date of issue)",
            "Apply online at crsbis.in for grant of Registration number (R-XXXXXXXX)",
            "Affix standard mark with unique registration number on product and packaging"
        ]

        return ComplianceRuleResult(
            rule_id=self.rule_id,
            rule_version=self.rule_version,
            is_matched=True,
            identified_standards=standards,
            potential_qcos=[self.source_order],
            certification_scheme=scheme,
            effective_date="Enforced",
            is_enforced=is_enforced,
            evidence=evidence,
            missing_information=missing_info,
            clarification_questions=clarification_questions,
            next_steps=next_steps,
            confidence=confidence,
            notes=notes,
        )
