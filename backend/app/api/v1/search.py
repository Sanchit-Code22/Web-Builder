from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.rag.engine import rag_engine
from app.schemas.search import SearchRequest, SearchResponse, SearchResultItem

router = APIRouter()


@router.post("/search", response_model=SearchResponse)
def search_standards(request: SearchRequest, db: Session = Depends(get_db)):
    """
    Search standards, QCOs, and testing clauses using the Hybrid RAG Engine.
    Executes Keyword + Vector search with Reciprocal Rank Fusion (RRF).
    """
    rag_result = rag_engine.retrieve_evidence(
        query=request.query,
        db=db,
        top_k=request.top_k,
        category_override=request.product_category
    )

    results: list[SearchResultItem] = []
    for item in rag_result["evidence"]:
        results.append(
            SearchResultItem(
                id=item["chunk_id"],
                title=f"{item['document_title']} - {item['section_title']}",
                document_type=item.get("certification_scheme") or "regulatory_standard",
                source_url=item["source_url"],
                snippet=item["text_content"][:300].replace("\n", " ") + "...",
                is_number=item.get("is_number"),
                qco_number=item.get("qco_number"),
                publication_date=item.get("publication_date"),
                effective_date=item.get("effective_date"),
                score=item["rrf_score"]
            )
        )

    return SearchResponse(
        query=request.query,
        total_results=len(results),
        results=results
    )
