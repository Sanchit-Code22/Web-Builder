import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "BIS Standards Copilot" in data["project"]


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["ok", "degraded"]
    assert "database" in data
    assert "services" in data


def test_chat():
    response = client.post("/api/chat", json={"message": "What standard applies to geysers?"})
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert "citations" in data
    assert "IS 2082:1993" in data["identified_standards"]
    assert len(data["citations"]) > 0


def test_search():
    response = client.post("/api/search", json={"query": "geyser", "top_k": 5})
    assert response.status_code == 200
    data = response.json()
    assert "results" in data
    assert len(data["results"]) > 0


def test_compliance_check():
    response = client.post("/api/compliance/check", json={"product_name": "electric water heater"})
    assert response.status_code == 200
    data = response.json()
    assert "IS 2082:1993" in data["identified_standards"]
    assert data["certification_scheme"] == "Scheme-I (ISI Mark)"


def test_standards_lookup():
    response = client.get("/api/standards/IS2082:1993")
    assert response.status_code == 200
    data = response.json()
    assert data["is_number"] == "IS 2082:1993"


def test_qcos_list():
    response = client.get("/api/qcos")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 3


def test_sources_list():
    response = client.get("/api/sources")
    assert response.status_code == 200
    data = response.json()
    assert "sources" in data
    assert len(data["sources"]) >= 5
