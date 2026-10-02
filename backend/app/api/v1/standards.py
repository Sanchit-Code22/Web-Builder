from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db

router = APIRouter()


@router.get("/standards/{standard_number}")
def get_standard(standard_number: str, db: Session = Depends(get_db)):
    """
    Fetch verified details of a specific Indian Standard by standard number.
    """
    std_clean = standard_number.replace(" ", "").upper()
    standards_db = {
        "IS2082:1993": {
            "is_number": "IS 2082:1993",
            "title": "Stationary Storage Type Electric Water Heaters",
            "status": "Active",
            "product_category": "Electrical Appliances",
            "publication_year": "1993",
            "reaffirmation_year": "2020",
            "qco_mandatory": True,
            "qco_name": "Electrical Appliances (Quality Control) Order",
            "certification_scheme": "Scheme-I (ISI Mark)",
            "official_url": "https://standards.bis.gov.in/"
        },
        "IS9873:2019": {
            "is_number": "IS 9873 (Part 1):2019",
            "title": "Safety of Toys - Mechanical and Physical Properties",
            "status": "Active",
            "product_category": "Toys and Children Products",
            "publication_year": "2019",
            "reaffirmation_year": "2024",
            "qco_mandatory": True,
            "qco_name": "Toys (Quality Control) Order, 2020",
            "certification_scheme": "Scheme-I (ISI Mark)",
            "official_url": "https://standards.bis.gov.in/"
        },
        "IS13252:2010": {
            "is_number": "IS 13252 (Part 1):2010",
            "title": "Information Technology Equipment - Safety - General Requirements",
            "status": "Active",
            "product_category": "Electronics & IT Goods",
            "publication_year": "2010",
            "reaffirmation_year": "2020",
            "qco_mandatory": True,
            "qco_name": "Electronics and Information Technology Goods (Requirement for Compulsory Registration) Order",
            "certification_scheme": "Compulsory Registration Scheme (CRS)",
            "official_url": "https://www.crsbis.in/"
        }
    }

    # Match normalized standard string
    for k, v in standards_db.items():
        if k in std_clean or std_clean in k:
            return v

    raise HTTPException(status_code=404, detail=f"Indian Standard '{standard_number}' not found in the verified database.")
