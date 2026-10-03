from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.rag.query_classifier import QueryClassifier, QueryAnalysis
from app.rag.retrievers import HybridRetriever
from app.core.logging import logger

GENERIC_REGULATORY_STOPWORDS = {
    "does", "need", "what", "which", "about", "mark", "marks", "under", "apply",
    "standard", "standards", "order", "orders", "indian", "license", "licence",
    "licensing", "scheme", "schemes", "require", "required", "requirement",
    "requirements", "compliance", "comply", "india", "product", "products",
    "item", "items", "bis", "isi", "qco", "qcos", "crs", "fmcs", "test", "tests",
    "testing", "lab", "labs", "laboratory", "laboratories", "procedure", "procedures",
    "manual", "manuals", "guideline", "guidelines", "guidance", "certify", "certified",
    "certification", "information", "details", "tell", "give", "show", "know", "how",
    "there", "apparatus", "scope", "applicable", "applicability", "covered", "mandatory",
    "compulsory", "enforced", "notification", "effective", "date", "dates", "process",
    "fees", "fee", "cost", "sample", "sampling", "container", "containers", "drive",
    "drives", "for", "the", "and", "with", "from", "are", "can", "you", "who", "city"
}



class RAGEngine:
    """
    Unified RAG Engine:
    Query Understanding -> Query Classification -> Query Expansion ->
    Hybrid Search (Keyword + Vector with RRF) -> Evidence Validation -> Structured Citations.
    """

    def __init__(self, rrf_k: int = 60):
        self.hybrid_retriever = HybridRetriever(rrf_k=rrf_k)

    def retrieve_evidence(
        self,
        query: str,
        db: Session,
        top_k: int = 5,
        category_override: Optional[str] = None
    ) -> Dict[str, Any]:
        # Step 1: Query Analysis & Classification
        analysis: QueryAnalysis = QueryClassifier.analyze_query(query)
        logger.info(
            f"Query classified as '{analysis.category}' with {len(analysis.expanded_terms)} expanded terms."
        )

        # Apply category override if user selected a specific product filter
        filters = dict(analysis.filters)
        if category_override:
            filters["product_category"] = category_override

        # Step 2: Handle Greetings and Out-of-Domain queries immediately
        if analysis.category == "greeting":
            return {
                "query": query,
                "analysis": {
                    "category": "greeting",
                    "is_exact_lookup": False,
                    "extracted_is_numbers": [],
                },
                "evidence": [],
                "citations": [
                    {
                        "title": "Bureau of Indian Standards Official Portal",
                        "url": "https://www.bis.gov.in/",
                        "section": "General Advisory",
                        "source_date": "Current",
                        "relevance": "Official Central Authority"
                    }
                ],
                "confidence": "high",
                "message": "Greeting inquiry."
            }

        if analysis.category == "out_of_domain":
            return {
                "query": query,
                "analysis": {
                    "category": analysis.category,
                    "is_exact_lookup": False,
                    "extracted_is_numbers": [],
                },

                "evidence": [],
                "citations": [],
                "confidence": "insufficient_evidence",
                "message": "Query appears outside the regulatory domain of Indian Standards and BIS services."
            }

        # Step 3: Hybrid Retrieval (Keyword + Vector with RRF)
        retrieved_items = self.hybrid_retriever.retrieve(
            query_text=query,
            expanded_terms=analysis.expanded_terms,
            db=db,
            filters=filters,
            is_exact_lookup=analysis.is_exact_lookup,
            top_k=top_k
        )

        # Step 4: Evidence Grounding Validation & Confidence Scoring
        if not retrieved_items:
            confidence = "insufficient_evidence"
        elif analysis.is_exact_lookup and analysis.extracted_is_numbers:
            # For exact lookup, verify that at least one retrieved chunk actually contains the requested IS number
            target_is = analysis.extracted_is_numbers[0].lower()
            exact_match_found = False
            for item in retrieved_items:
                is_num = (item.get("is_number") or "").lower()
                title = (item.get("document_title") or "").lower()
                text = (item.get("text_content") or "").lower()
                if target_is in is_num or is_num in target_is or target_is in title or target_is in text:
                    exact_match_found = True
                    break
            if not exact_match_found:
                confidence = "insufficient_evidence"
                retrieved_items = []
            else:
                confidence = "high"
        else:
            # Check whether substantive terms or expanded synonyms appear in retrieved text
            candidate_terms = [
                t.strip("?.,!;:\"'()[]{}").lower()
                for t in (analysis.expanded_terms + query.split())
                if len(t) > 2 and t.lower() not in GENERIC_REGULATORY_STOPWORDS
            ]

            has_substantive_hit = False
            if candidate_terms:
                combined_evidence_text = " ".join(
                    f"{item['document_title']} {item['text_content']}" for item in retrieved_items
                ).lower()
                for ct in candidate_terms:
                    if ct in combined_evidence_text:
                        has_substantive_hit = True
                        break
            else:
                has_substantive_hit = True

            if not has_substantive_hit:
                # Evidence matched generic tokens (e.g. 'mark') but not the requested subject
                confidence = "insufficient_evidence"
                retrieved_items = []
            else:
                top_score = retrieved_items[0]["rrf_score"]
                if top_score >= 1.0 or top_score >= 0.020:
                    confidence = "high"
                elif top_score >= 0.014:
                    confidence = "medium"
                else:
                    confidence = "low"


        # Step 5: Format Citations with provenance tracking
        citations = []
        seen_urls = set()
        for item in retrieved_items:
            url_key = f"{item['source_url']}#{item['section_title']}"
            if url_key in seen_urls:
                continue
            seen_urls.add(url_key)

            citations.append({
                "title": item["document_title"],
                "url": item["source_url"],
                "section": f"{item['section_title']}{' (' + item['clause_number'] + ')' if item['clause_number'] else ''}",
                "source_date": item["publication_date"] or item["effective_date"] or "Current",
                "relevance": f"Matched via {', '.join(item['matched_methods'])} (Score: {item['rrf_score']})"
            })

        return {
            "query": query,
            "analysis": {
                "category": analysis.category,
                "is_exact_lookup": analysis.is_exact_lookup,
                "extracted_is_numbers": analysis.extracted_is_numbers,
                "applied_filters": filters,
            },
            "evidence": retrieved_items,
            "citations": citations,
            "confidence": confidence
        }


rag_engine = RAGEngine()
