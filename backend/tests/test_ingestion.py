import pytest
from app.ingestion.cleaner import clean_text, extract_dates, extract_is_numbers
from app.ingestion.extractor import DocumentExtractor
from app.ingestion.chunker import StructureAwareChunker
from app.ingestion.pipeline import ingestion_pipeline
from app.db.session import SessionLocal
from app.db.models import Document, DocumentChunk


def test_clean_text():
    dirty = "  Clause  1.1:   “Special”   ‘Test’\n\n\n\nLine 2   "
    cleaned = clean_text(dirty)
    assert '“' not in cleaned
    assert '”' not in cleaned
    assert '"Special"' in cleaned
    assert "\n\n\n" not in cleaned


def test_entity_extraction():
    sample = "Under IS 2082:1993 and IS/IEC 62368-1, enforced on 01 January 2021 by DPIIT."
    standards = extract_is_numbers(sample)
    dates = extract_dates(sample)

    assert "IS 2082:1993" in standards
    assert "IS/IEC 62368-1" in standards
    assert "01 January 2021" in dates


def test_html_table_extraction():
    html = """
    <html>
        <body>
            <h1>Test Title</h1>
            <table>
                <tr><th>Standard</th><th>Product</th></tr>
                <tr><td>IS 2082</td><td>Geyser</td></tr>
            </table>
        </body>
    </html>
    """
    res = DocumentExtractor.extract_from_html(html)
    assert res["title"] == "Test Title"
    assert len(res["tables"]) == 1
    assert "| Standard | Product |" in res["text"]
    assert "| IS 2082 | Geyser |" in res["text"]


def test_structure_aware_chunker():
    chunker = StructureAwareChunker(target_chunk_size=300, max_chunk_size=500)
    sample_text = """
Clause 1. Scope
This standard specifies requirements for household electric appliances.

Clause 2. Hydrostatic Pressure Test
The container shall withstand 1.0 MPa pressure.
Provided that unvented units shall have relief valves.

Clause 3. Marking
Every unit shall be marked with ISI Mark.
    """
    chunks = chunker.chunk_document(
        document_title="Test Standard",
        full_text=sample_text,
        is_number="IS 2082:1993",
        qco_number="Appliance QCO"
    )

    assert len(chunks) >= 3
    # Check that contextual header was prepended
    first_chunk = chunks[0]
    assert "[Document: Test Standard]" in first_chunk.text_content
    assert "[Standard: IS 2082:1993]" in first_chunk.text_content
    assert first_chunk.meta_info["is_number"] == "IS 2082:1993"


def test_ingestion_pipeline_seeding():
    db = SessionLocal()
    try:
        stats = ingestion_pipeline.seed_mvp_knowledge_base(db)
        assert stats["total_documents"] >= 8
        assert (stats["total_chunks_created"] > 0) or (stats["skipped_duplicates"] >= 8)

        # Verify documents exist in database
        doc_count = db.query(Document).count()
        chunk_count = db.query(DocumentChunk).count()

        assert doc_count >= 8
        assert chunk_count >= 15

        # Check incremental re-run: duplicate content hashes should be skipped
        second_run = ingestion_pipeline.seed_mvp_knowledge_base(db)
        assert second_run["stored_new"] == 0
        assert second_run["skipped_duplicates"] >= 8
    finally:
        db.close()
