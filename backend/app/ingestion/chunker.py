import re
from typing import List, Dict, Any, Optional
from app.ingestion.cleaner import extract_dates, extract_is_numbers


class ChunkPayload:
    def __init__(
        self,
        chunk_index: int,
        section_title: str,
        clause_number: Optional[str],
        text_content: str,
        token_count: int,
        meta_info: Dict[str, Any],
    ):
        self.chunk_index = chunk_index
        self.section_title = section_title
        self.clause_number = clause_number
        self.text_content = text_content
        self.token_count = token_count
        self.meta_info = meta_info


class StructureAwareChunker:
    """
    Structure-aware chunker designed specifically for regulatory and standards documents.
    Preserves clauses, tables, exemptions, and parent context headers.
    """

    def __init__(
        self,
        target_chunk_size: int = 1000,  # ~250 words
        max_chunk_size: int = 1500,     # ~375 words
        chunk_overlap: int = 150,
    ):
        self.target_chunk_size = target_chunk_size
        self.max_chunk_size = max_chunk_size
        self.chunk_overlap = chunk_overlap

        # Regulatory heading/clause patterns
        self.clause_regex = re.compile(
            r"^(?:(?:Clause|Section|Rule|Schedule|Part|Order|Article)\s+[\dA-Z.-]+|"
            r"[\d]+(?:\.[\d]+)+\s+[A-Z]|"
            r"(?:Provided that|Exemptions?|Scope|Definitions?|Testing Requirements?|Sampling|Fees?):?)",
            re.IGNORECASE | re.MULTILINE
        )

    def chunk_document(
        self,
        document_title: str,
        full_text: str,
        is_number: Optional[str] = None,
        qco_number: Optional[str] = None,
        certification_scheme: Optional[str] = None,
    ) -> List[ChunkPayload]:
        if not full_text or not full_text.strip():
            return []

        # Step 1: Divide by major paragraphs and markdown tables
        paragraphs = full_text.split("\n\n")
        sections: List[Dict[str, Any]] = []

        current_section_title = "Overview / General Provisions"
        current_clause = None
        current_buffer: List[str] = []

        for p in paragraphs:
            p_strip = p.strip()
            if not p_strip:
                continue

            # Check if paragraph starts with a regulatory clause or section heading
            clause_match = self.clause_regex.match(p_strip)
            if clause_match:
                # Flush previous section if buffer has text
                if current_buffer:
                    section_text = "\n\n".join(current_buffer)
                    sections.append({
                        "title": current_section_title,
                        "clause": current_clause,
                        "text": section_text
                    })
                    current_buffer = []

                # Extract header line
                first_line = p_strip.split("\n")[0]
                current_section_title = first_line[:120]
                current_clause = clause_match.group(0)[:50]

            current_buffer.append(p_strip)

        # Flush final buffer
        if current_buffer:
            sections.append({
                "title": current_section_title,
                "clause": current_clause,
                "text": "\n\n".join(current_buffer)
            })

        # Step 2: Ensure sections fit within chunk boundaries and prepend contextual headers
        final_chunks: List[ChunkPayload] = []
        chunk_idx = 0

        for sec in sections:
            sec_text = sec["text"]
            sec_title = sec["title"]
            clause_num = sec["clause"]

            # If section text is small enough, keep as single atomic chunk
            if len(sec_text) <= self.max_chunk_size:
                chunk_text = self._build_contextual_text(
                    document_title, is_number, sec_title, clause_num, sec_text
                )
                final_chunks.append(
                    self._create_chunk_payload(
                        chunk_idx, sec_title, clause_num, chunk_text, is_number, qco_number, certification_scheme
                    )
                )
                chunk_idx += 1
            else:
                # Split oversized section into sliding sub-chunks with overlap
                sub_parts = self._split_with_overlap(sec_text)
                for part_idx, part in enumerate(sub_parts):
                    part_title = f"{sec_title} (Part {part_idx + 1})"
                    chunk_text = self._build_contextual_text(
                        document_title, is_number, part_title, clause_num, part
                    )
                    final_chunks.append(
                        self._create_chunk_payload(
                            chunk_idx, part_title, clause_num, chunk_text, is_number, qco_number, certification_scheme
                        )
                    )
                    chunk_idx += 1

        return final_chunks

    def _split_with_overlap(self, text: str) -> List[str]:
        """Split text into overlapping pieces respecting sentence breaks."""
        sentences = re.split(r"(?<=[.!?])\s+", text)
        chunks = []
        current = []
        current_len = 0

        for s in sentences:
            s_len = len(s)
            if current_len + s_len > self.target_chunk_size and current:
                chunk_str = " ".join(current)
                chunks.append(chunk_str)

                # Keep overlap from end of current chunk
                overlap_chars = 0
                overlap_sentences = []
                for prev in reversed(current):
                    if overlap_chars + len(prev) < self.chunk_overlap:
                        overlap_sentences.insert(0, prev)
                        overlap_chars += len(prev)
                    else:
                        break
                current = overlap_sentences
                current_len = sum(len(x) for x in current)

            current.append(s)
            current_len += s_len

        if current:
            chunks.append(" ".join(current))

        return chunks

    def _build_contextual_text(
        self,
        document_title: str,
        is_number: Optional[str],
        section_title: str,
        clause_number: Optional[str],
        body_text: str,
    ) -> str:
        """Add contextual header to preserve document identity during retrieval."""
        headers = [f"[Document: {document_title}]"]
        if is_number:
            headers.append(f"[Standard: {is_number}]")
        if clause_number:
            headers.append(f"[Clause: {clause_number}]")
        headers.append(f"[Section: {section_title}]")

        header_line = " ".join(headers)
        return f"{header_line}\n\n{body_text}"

    def _create_chunk_payload(
        self,
        chunk_idx: int,
        section_title: str,
        clause_number: Optional[str],
        text: str,
        is_number: Optional[str],
        qco_number: Optional[str],
        certification_scheme: Optional[str],
    ) -> ChunkPayload:
        approx_tokens = max(1, len(text) // 4)
        has_table = "|" in text and "---" in text
        has_exception = any(k in text.lower() for k in ["provided that", "exemption", "exempted", "not apply"])
        dates = extract_dates(text)
        referenced_standards = extract_is_numbers(text)

        meta = {
            "is_number": is_number,
            "qco_number": qco_number,
            "certification_scheme": certification_scheme,
            "has_table": has_table,
            "has_exception": has_exception,
            "dates_referenced": dates,
            "standards_referenced": referenced_standards,
        }

        return ChunkPayload(
            chunk_index=chunk_idx,
            section_title=section_title,
            clause_number=clause_number,
            text_content=text,
            token_count=approx_tokens,
            meta_info=meta,
        )
