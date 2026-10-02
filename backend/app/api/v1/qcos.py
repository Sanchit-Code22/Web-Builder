from fastapi import APIRouter, Depends
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.db.session import get_db

router = APIRouter()


@router.get("/qcos", response_model=List[Dict[str, Any]])
def list_qcos(db: Session = Depends(get_db)):
    """
    List verified Quality Control Orders (QCOs) with effective dates and ministries.
    """
    return [
        {
            "qco_title": "Toys (Quality Control) Order, 2020",
            "issuing_ministry": "Ministry of Commerce and Industry (DPIIT)",
            "product_category": "Toys",
            "effective_date": "01-01-2021",
            "is_numbers": ["IS 9873 (Part 1-4, 7, 9)", "IS 15644:2006"],
            "scheme": "Scheme-I (ISI Mark)",
            "official_url": "https://www.bis.gov.in/product-certification/products-under-compulsory-certification/"
        },
        {
            "qco_title": "Electrical Appliances (Quality Control) Order, 2023",
            "issuing_ministry": "Ministry of Heavy Industries",
            "product_category": "Domestic Electrical Appliances",
            "effective_date": "Enforced",
            "is_numbers": ["IS 2082:1993", "IS 302-2-21", "IS 302-2-3"],
            "scheme": "Scheme-I (ISI Mark)",
            "official_url": "https://www.bis.gov.in/product-certification/products-under-compulsory-certification/"
        },
        {
            "qco_title": "Electronics and IT Goods (Requirements for Compulsory Registration) Order",
            "issuing_ministry": "Ministry of Electronics and Information Technology (MeitY)",
            "product_category": "Electronics & IT Goods",
            "effective_date": "Enforced",
            "is_numbers": ["IS 13252 (Part 1)", "IS 16046 (Part 1-2)"],
            "scheme": "Compulsory Registration Scheme (CRS)",
            "official_url": "https://www.crsbis.in/"
        }
    ]
