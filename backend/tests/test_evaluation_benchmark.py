import pytest
from app.evaluation.runner import benchmark_runner
from app.db.session import SessionLocal


def test_full_benchmark_suite():
    db = SessionLocal()
    try:
        summary = benchmark_runner.run_benchmark(db=db)

        # Assert key SIH production requirements
        assert summary["total_benchmark_queries"] >= 50
        assert summary["precision_at_k_percent"] >= 85.0
        assert summary["recall_at_k_percent"] >= 85.0
        assert summary["citation_correctness_percent"] >= 95.0
        assert summary["hallucination_rate_percent"] == 0.0
        assert summary["insufficient_evidence_accuracy_percent"] >= 90.0
        assert summary["average_latency_ms"] < 200.0
    finally:
        db.close()
