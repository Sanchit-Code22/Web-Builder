from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.search import SearchRequest, SearchResponse, SearchResultItem

router = APIRouter()


@router.post("/search", response_model=SearchResponse)
def search_standards(request: SearchRequest, db: Session = Depends(get_db)):
    """
    Search standards and QCOs by keyword, IS number, or product category.
    """
    # Baseline demo items for Milestone 1
    mock_results = [
        SearchResultItem(
            id="std-is-2082",
            title="IS 2082:1993 - Stationary Storage Type Electric Water Heaters",
            document_type="standard",
            source_url="https://standards.bis.gov.in/",
            snippet="Specification for stationary storage type electric water heaters intended for household and similar use.",
            is_number="IS 2082:1993",
            qco_number="Electrical Appliances QCO",
            publication_date="1993",
            effective_date="Mandatory under QCO",
            score=0.95
        ),
        SearchResultItem(
            id="std-is-9873",
            title="IS 9873 (Part 1):2019 - Safety of Toys: Mechanical and Physical Properties",
            document_type="standard",
            source_url="https://standards.bis.gov.in/",
            snippet="Requirements and methods of tests for mechanical and physical properties of toys.",
            is_number="IS 9873:2019",
            qco_number="Toys (Quality Control) Order, 2020",
            publication_date="2019",
            effective_date="01-01-2021",
            score=0.88
        ),
        SearchResultItem(
            id="std-is-13252",
            title="IS 13252 (Part 1):2010 - Information Technology Equipment Safety",
            document_type="standard",
            source_url="https://www.crsbis.in/",
            snippet="General safety requirements for information technology equipment under the Compulsory Registration Scheme (CRS).",
            is_number="IS 13252 (Part 1):2010",
            qco_number="CRO Phase-I / MeitY",
            publication_date="2010",
            effective_date="03-04-2013",
            score=0.82
        )
    ]

    filtered = [
        r for r in mock_results
        if request.query.lower() in r.title.lower()
        or (r.is_number and request.query.lower() in r.is_number.lower())
        or request.query.strip() == ""
    ]

    return SearchResponse(
        query=request.query,
        total_results=len(filtered) if filtered else len(mock_results),
        results=filtered if filtered else mock_results[:request.top_k]
    )
