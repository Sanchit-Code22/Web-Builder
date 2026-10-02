from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.compliance.rules import (
    ComplianceRule,
    ComplianceRuleResult,
    WaterHeaterComplianceRule,
    ToysComplianceRule,
    ElectronicsCRSComplianceRule,
)
from app.db.models import IndianStandard, QualityControlOrder
from app.schemas.compliance import ComplianceCheckRequest, ComplianceCheckResponse
from app.core.logging import logger


class ComplianceEngine:
    """
    Deterministic Compliance Rule Engine:
    Evaluates product parameters, scope, variants, jurisdiction, and effective dates
    without relying on LLM generative guesswork.
    """

    def __init__(self):
        self._rules: List[ComplianceRule] = [
            WaterHeaterComplianceRule(),
            ToysComplianceRule(),
            ElectronicsCRSComplianceRule(),
        ]

    def evaluate_compliance(
        self,
        request: ComplianceCheckRequest,
        db: Session,
    ) -> ComplianceCheckResponse:
        logger.info(f"Evaluating compliance for product: '{request.product_name}'")

        # Step 1: Match against registered deterministic compliance rules
        for rule in self._rules:
            if rule.applies_to_product(request.product_name):
                logger.info(f"Matched deterministic rule: {rule.rule_id} (v{rule.rule_version})")
                res = rule.evaluate(
                    product_name=request.product_name,
                    manufacturer_location=request.manufacturer_location,
                    intended_market=request.intended_market,
                    product_variant=request.product_variant,
                    intended_use=request.intended_use,
                )

                return ComplianceCheckResponse(
                    identified_standards=res.identified_standards,
                    potential_qcos=res.potential_qcos,
                    certification_scheme=res.certification_scheme,
                    effective_date=res.effective_date,
                    evidence=res.evidence,
                    confidence=res.confidence,
                    missing_information=res.missing_information,
                    next_steps=res.next_steps,
                )

        # Step 2: Database fallback lookup for other catalog standards and QCOs
        prod_clean = request.product_name.lower().strip()
        matched_standards = (
            db.query(IndianStandard)
            .filter(IndianStandard.title.ilike(f"%{prod_clean}%"))
            .all()
        )
        matched_qcos = (
            db.query(QualityControlOrder)
            .filter(QualityControlOrder.product_category.ilike(f"%{prod_clean}%"))
            .all()
        )

        if matched_standards or matched_qcos:
            std_codes = [s.is_number for s in matched_standards]
            qco_titles = [q.qco_title for q in matched_qcos]
            evidence = []
            for s in matched_standards:
                evidence.append({
                    "source": "Indian Standards Catalog",
                    "standard": s.is_number,
                    "title": s.title,
                    "url": s.official_url or "https://standards.bis.gov.in/",
                })
            for q in matched_qcos:
                evidence.append({
                    "source": "Quality Control Orders Catalog",
                    "qco": q.qco_title,
                    "ministry": q.issuing_ministry,
                    "effective_date": q.effective_date,
                    "url": q.official_url or "https://www.bis.gov.in/",
                })

            return ComplianceCheckResponse(
                identified_standards=std_codes,
                potential_qcos=qco_titles,
                certification_scheme="Scheme-I (Verification Required)",
                effective_date=matched_qcos[0].effective_date if matched_qcos else "Refer to QCO",
                evidence=evidence,
                confidence="medium",
                missing_information=[
                    "Exact product technical datasheet and components",
                    "Scope confirmation against Indian Standard clause 1"
                ],
                next_steps=[
                    "Review product scope in relevant Indian Standard",
                    "Confirm whether your specific sub-variant is exempt under the QCO schedule"
                ],
            )

        # Step 3: Insufficient Evidence Handling
        return ComplianceCheckResponse(
            identified_standards=[],
            potential_qcos=[],
            certification_scheme=None,
            effective_date=None,
            evidence=[],
            confidence="insufficient_evidence",
            missing_information=[
                "Detailed technical product specifications or datasheet",
                "Operating voltage, wattage, pressure, or material composition",
                "Exact intended end-use classification"
            ],
            next_steps=[
                "Verify whether the product falls under any notified QCO using specific technical keywords",
                "Consult the official BIS 'Know Your Standards' portal for exact categorization",
                "Note: The absence of a search result does not legally prove exemption from certification"
            ],
        )


compliance_engine = ComplianceEngine()
