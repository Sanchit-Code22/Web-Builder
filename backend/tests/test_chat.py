import pytest
from app.llm.service import chatbot_service
from app.db.session import SessionLocal


def test_chat_geyser_query():
    db = SessionLocal()
    try:
        response = chatbot_service.answer_query(
            message="What standard applies to electric geysers and what are the testing requirements?",
            db=db
        )

        assert response.confidence in ["high", "medium"]
        assert len(response.identified_standards) > 0
        assert "IS 2082:1993" in response.identified_standards
        assert any("Electrical Appliances" in q for q in response.potential_qcos)
        assert len(response.citations) > 0
        assert len(response.next_steps) >= 3
        assert len(response.follow_up_questions) >= 1

        # Check citation URL validity
        for c in response.citations:
            assert c.url.startswith("https://")
    finally:
        db.close()


def test_chat_toy_query():
    db = SessionLocal()
    try:
        response = chatbot_service.answer_query(
            message="Are toys under mandatory BIS certification in India?",
            db=db
        )

        assert response.confidence in ["high", "medium"]
        assert "IS 9873 (Part 1):2019" in response.identified_standards
        assert any("Toys" in q for q in response.potential_qcos)
        assert any("Scheme-I" in step or "portal" in step.lower() for step in response.next_steps)
    finally:
        db.close()


def test_chat_insufficient_evidence():
    db = SessionLocal()
    try:
        response = chatbot_service.answer_query(
            message="Does a space rocket thruster need a BIS ISI mark?",
            db=db
        )

        assert response.confidence == "insufficient_evidence"
        assert len(response.identified_standards) == 0
        assert "does not mean your product is exempt" in response.answer.lower()
        assert len(response.follow_up_questions) >= 1
    finally:
        db.close()


def test_chat_out_of_domain():
    db = SessionLocal()
    try:
        response = chatbot_service.answer_query(
            message="Can you give me a recipe for chocolate cake?",
            db=db
        )

        assert response.confidence == "insufficient_evidence"
        assert len(response.identified_standards) == 0
    finally:
        db.close()
