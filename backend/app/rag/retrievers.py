import math
from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.db.models import Document, DocumentChunk
from app.rag.embeddings import get_embedding_provider
from app.core.logging import logger

REGULATORY_STOPWORDS = {
    "does", "need", "what", "which", "about", "mark", "under", "apply",
    "standard", "order", "indian", "license", "licence", "scheme", "require",
    "required", "requirements", "compliance", "india", "products", "item", "items",
    "bis", "isi", "tell", "show", "give", "please", "can", "you", "for", "the", "and"
}


class ScoredChunk:
    def __init__(self, chunk: DocumentChunk, score: float, match_type: str = "keyword"):
        self.chunk = chunk
        self.score = score
        self.match_type = match_type


class KeywordRetriever:
    """
    Keyword-based full-text retrieval with BM25-like relevance scoring and stopword filtration.
    """

    @staticmethod
    def retrieve(
        terms: List[str],
        db: Session,
        filters: Dict[str, Any],
        top_k: int = 15
    ) -> List[ScoredChunk]:
        query = db.query(DocumentChunk).join(Document)

        # Filter out generic stop words to focus search on specific products and standard numbers
        meaningful_terms = [t for t in terms if t.lower().strip() not in REGULATORY_STOPWORDS and len(t.strip()) > 2]
        search_terms = meaningful_terms if meaningful_terms else terms

        # Apply metadata filters
        if "is_number" in filters and filters["is_number"]:
            is_no = filters["is_number"]
            query = query.filter(
                or_(
                    Document.is_number.ilike(f"%{is_no}%"),
                    DocumentChunk.text_content.ilike(f"%{is_no}%")
                )
            )
        if "product_category" in filters and filters["product_category"]:
            query = query.filter(Document.product_category == filters["product_category"])

        if "document_type" in filters and filters["document_type"]:
            query = query.filter(Document.document_type == filters["document_type"])

        # Construct term matching clauses
        if search_terms:
            term_clauses = []
            for t in search_terms:
                term_clauses.append(DocumentChunk.text_content.ilike(f"%{t}%"))
                term_clauses.append(Document.document_title.ilike(f"%{t}%"))
            query = query.filter(or_(*term_clauses))

        chunks = query.limit(top_k * 2).all()
        scored: List[ScoredChunk] = []

        for ch in chunks:
            text_lower = ch.text_content.lower()
            title_lower = ch.document.document_title.lower()

            score = 0.0
            for t in search_terms:
                t_lower = t.lower()
                freq = text_lower.count(t_lower)
                if freq > 0:
                    score += 1.0 + math.log(freq + 1)
                if t_lower in title_lower:
                    score += 2.0  # title match boost

            if score > 0:
                scored.append(ScoredChunk(chunk=ch, score=score, match_type="keyword"))

        scored.sort(key=lambda x: x.score, reverse=True)
        return scored[:top_k]


class VectorRetriever:
    """
    Semantic vector retrieval using cosine similarity.
    Works seamlessly across PostgreSQL+pgvector and SQLite/in-memory environments.
    """

    def __init__(self):
        self.embedding_provider = get_embedding_provider()

    def _cosine_similarity(self, v1: List[float], v2: List[float]) -> float:
        if not v1 or not v2 or len(v1) != len(v2):
            return 0.0
        dot = sum(a * b for a, b in zip(v1, v2))
        norm1 = math.sqrt(sum(a * a for a in v1))
        norm2 = math.sqrt(sum(b * b for b in v2))
        if norm1 == 0 or norm2 == 0:
            return 0.0
        return dot / (norm1 * norm2)

    def retrieve(
        self,
        query_text: str,
        db: Session,
        filters: Dict[str, Any],
        top_k: int = 15
    ) -> List[ScoredChunk]:
        query_vec = self.embedding_provider.embed_text(query_text)
        query = db.query(DocumentChunk).join(Document)

        if "product_category" in filters and filters["product_category"]:
            query = query.filter(Document.product_category == filters["product_category"])

        chunks = query.limit(top_k * 3).all()
        scored: List[ScoredChunk] = []

        for ch in chunks:
            chunk_vec = ch.embedding_json
            if not chunk_vec:
                chunk_vec = self.embedding_provider.embed_text(ch.text_content)
                ch.embedding_json = chunk_vec

            sim = self._cosine_similarity(query_vec, chunk_vec)
            scored.append(ScoredChunk(chunk=ch, score=sim, match_type="vector"))

        try:
            db.commit()
        except Exception:
            db.rollback()

        scored.sort(key=lambda x: x.score, reverse=True)
        return scored[:top_k]


class HybridRetriever:
    """
    Hybrid Retrieval combining Keyword and Vector search via Reciprocal Rank Fusion (RRF).
    Formula: RRF_Score(d) = 1/(k + rank_keyword) + 1/(k + rank_vector) with k=60.
    """

    def __init__(self, rrf_k: int = 60):
        self.rrf_k = rrf_k
        self.vector_retriever = VectorRetriever()

    def retrieve(
        self,
        query_text: str,
        expanded_terms: List[str],
        db: Session,
        filters: Dict[str, Any],
        is_exact_lookup: bool = False,
        top_k: int = 5
    ) -> List[Dict[str, Any]]:
        # 1. Fetch Keyword Ranked List
        keyword_results = KeywordRetriever.retrieve(
            terms=expanded_terms,
            db=db,
            filters=filters,
            top_k=20
        )

        # 2. Fetch Vector Ranked List (only if not an out-of-scope query)
        vector_results = self.vector_retriever.retrieve(
            query_text=query_text,
            db=db,
            filters=filters,
            top_k=20
        )

        # 3. Apply Reciprocal Rank Fusion (RRF)
        rrf_scores: Dict[str, float] = {}
        chunk_map: Dict[str, DocumentChunk] = {}
        provenance_map: Dict[str, List[str]] = {}

        # Keyword ranks
        for rank, item in enumerate(keyword_results, start=1):
            cid = item.chunk.id
            chunk_map[cid] = item.chunk
            rrf_scores[cid] = rrf_scores.get(cid, 0.0) + (1.0 / (self.rrf_k + rank))
            provenance_map.setdefault(cid, []).append(f"keyword(rank={rank})")

        # Vector ranks - only include if vector similarity is above a baseline semantic floor (0.15)
        for rank, item in enumerate(vector_results, start=1):
            if item.score >= 0.15:
                cid = item.chunk.id
                chunk_map[cid] = item.chunk
                rrf_scores[cid] = rrf_scores.get(cid, 0.0) + (1.0 / (self.rrf_k + rank))
                provenance_map.setdefault(cid, []).append(f"vector(rank={rank})")

        # Prioritize exact identifier matches
        if is_exact_lookup and "is_number" in filters:
            target_is = filters["is_number"].lower()
            for cid, ch in chunk_map.items():
                is_num = (ch.document.is_number or "").lower()
                doc_title = (ch.document.document_title or "").lower()
                text_low = ch.text_content.lower()
                if target_is in is_num or is_num in target_is or target_is in doc_title or target_is in text_low:
                    rrf_scores[cid] += 1.0


        sorted_cids = sorted(rrf_scores.keys(), key=lambda c: rrf_scores[c], reverse=True)

        final_results = []
        seen_text_hashes = set()

        for cid in sorted_cids[:top_k]:
            ch = chunk_map[cid]
            snippet_key = ch.text_content[:80].strip()
            if snippet_key in seen_text_hashes:
                continue
            seen_text_hashes.add(snippet_key)

            final_results.append({
                "chunk_id": ch.id,
                "document_id": ch.document.id,
                "document_title": ch.document.document_title,
                "section_title": ch.section_title or "General Provisions",
                "clause_number": ch.clause_number,
                "text_content": ch.text_content,
                "is_number": ch.document.is_number,
                "qco_number": ch.document.qco_number,
                "certification_scheme": ch.document.certification_scheme,
                "publication_date": ch.document.publication_date,
                "effective_date": ch.document.effective_date,
                "source_url": ch.document.source_url,
                "rrf_score": round(rrf_scores[cid], 4),
                "matched_methods": provenance_map.get(cid, []),
            })

        return final_results
