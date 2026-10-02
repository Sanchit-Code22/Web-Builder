import pytest
from app.rag.embeddings import get_embedding_provider, FallbackDeterministicEmbeddingProvider
from app.rag.query_classifier import QueryClassifier
from app.rag.retrievers import HybridRetriever
from app.rag.engine import rag_engine
from app.db.session import SessionLocal


def test_embedding_provider_normalization():
    provider = FallbackDeterministicEmbeddingProvider(dimensions=1536)
    vec1 = provider.embed_text("Safety requirements for stationary storage water heaters")
    vec2 = provider.embed_text("Safety requirements for stationary storage water heaters")
    vec3 = provider.embed_text("Completely unrelated topic about mangoes and trees")

    assert len(vec1) == 1536
    # Determinism
    assert vec1 == vec2
    # Distinctness
    assert vec1 != vec3

    # Check L2 norm is approximately 1.0
    norm = sum(x * x for x in vec1) ** 0.5
    assert abs(norm - 1.0) < 1e-4


def test_query_classifier_exact_standard():
    analysis = QueryClassifier.analyze_query("Tell me about IS 2082:1993")
    assert analysis.category == "exact_standard_lookup"
    assert analysis.is_exact_lookup is True
    assert "IS 2082:1993" in analysis.extracted_is_numbers


def test_query_classifier_synonym_expansion():
    analysis = QueryClassifier.analyze_query("How to certify a geyser?")
    assert analysis.category in ["product_name_lookup", "certification_guidance"]
    assert "water heater" in analysis.expanded_terms or "is 2082" in [t.lower() for t in analysis.expanded_terms]


def test_query_classifier_out_of_domain():
    analysis = QueryClassifier.analyze_query("What is the latest cricket score?")
    assert analysis.category == "out_of_domain"


def test_rag_engine_retrieval_geyser():
    db = SessionLocal()
    try:
        result = rag_engine.retrieve_evidence("geyser hydrostatic pressure test", db=db, top_k=3)
        assert len(result["evidence"]) > 0
        assert result["confidence"] in ["high", "medium"]

        top_doc = result["evidence"][0]
        assert "IS 2082" in top_doc["document_title"] or "water heater" in top_doc["text_content"].lower()

        # Check citations structure
        assert len(result["citations"]) > 0
        citation = result["citations"][0]
        assert "title" in citation
        assert "url" in citation
        assert "section" in citation
        assert "relevance" in citation
    finally:
        db.close()


def test_rag_engine_out_of_domain():
    db = SessionLocal()
    try:
        result = rag_engine.retrieve_evidence("who is the best cricket captain?", db=db)
        assert result["confidence"] == "insufficient_evidence"
        assert len(result["evidence"]) == 0
    finally:
        db.close()
