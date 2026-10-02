import pytest
from app.db.session import SessionLocal
from app.ingestion.pipeline import ingestion_pipeline


@pytest.fixture(scope="session", autouse=True)
def setup_test_knowledge_base():
    """Ensure the test database has seeded regulatory documents for all tests."""
    db = SessionLocal()
    try:
        ingestion_pipeline.seed_mvp_knowledge_base(db)
    finally:
        db.close()
