from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.compliance import ComplianceCheckRequest, ComplianceCheckResponse

router = APIRouter()


@router.post("/compliance/check", response_model=ComplianceCheckResponse)
def check_compliance(request: ComplianceCheckRequest, db: Session = Depends(get_db)):
    """
    Structured Product-to-Standard & QCO Compliance Rule Engine.
    """
    prod = request.product_name.lower()
    
    if "geyser" in prod or "water heater" in prod:
        return ComplianceCheckResponse(
            identified_standards=["IS 2082:1993", "IS 302-2-21"],
            potential_qcos=["Electrical Appliances (Quality Control) Order"],
            certification_scheme="Scheme-I (ISI Mark)",
            effective_date="Enforced / Mandatory",
            evidence=[
                {
                    "source": "BIS Compulsory Certification List",
                    "url": "https://www.bis.gov.in/product-certification/products-under-compulsory-certification/",
                    "note": "Stationary storage type electric water heaters require mandatory ISI Mark before sale/import."
                }
            ],
            confidence="high",
            missing_information=[],
            next_steps=[
                "Confirm storage capacity (e.g., 10L, 15L, 25L)",
                "Conduct preliminary safety tests per IS 302-2-21",
                "Apply online via Manakonline portal"
            ]
        )
    elif "toy" in prod:
        return ComplianceCheckResponse(
            identified_standards=["IS 9873 (Part 1):2019", "IS 15644:2006"],
            potential_qcos=["Toys (Quality Control) Order, 2020"],
            certification_scheme="Scheme-I (ISI Mark) for Domestic & FMCS for Foreign",
            effective_date="01-01-2021",
            evidence=[
                {
                    "source": "DPIIT Toys QCO 2020",
                    "url": "https://www.bis.gov.in/",
                    "note": "All toys for children up to 14 years must comply with IS 9873 parts and bear the Standard Mark."
                }
            ],
            confidence="high",
            missing_information=[],
            next_steps=[
                "Classify whether toy is electric or non-electric",
                "Submit samples to BIS recognized NABL laboratory",
                "Obtain Scheme-I factory inspection and license"
            ]
        )
    else:
        return ComplianceCheckResponse(
            identified_standards=[],
            potential_qcos=[],
            certification_scheme=None,
            effective_date=None,
            evidence=[],
            confidence="insufficient_evidence",
            missing_information=[
                "Detailed product technical specifications",
                "Target voltage/wattage or material composition",
                "Exact intended end-use classification"
            ],
            next_steps=[
                "Provide detailed technical variant or function of the product",
                "Consult the BIS standards directory for exact keyword classification"
            ]
        )
