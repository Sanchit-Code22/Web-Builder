import os
import yaml
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.config import Settings

client = TestClient(app)


def test_root_probes():
    """Verify standard orchestrator and load balancer probes."""
    r_root = client.get("/")
    assert r_root.status_code == 200
    assert r_root.json()["status"] == "online"

    r_health = client.get("/health")
    assert r_health.status_code == 200
    assert r_health.json()["status"] == "ok"

    r_ready = client.get("/ready")
    assert r_ready.status_code == 200
    assert r_ready.json()["ready"] is True

    r_live = client.get("/live")
    assert r_live.status_code == 200
    assert r_live.json()["live"] is True


def test_api_health_detailed():
    """Verify detailed /api/health report with database and services status."""
    r = client.get("/api/health")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "ok"
    assert data["database"]["status"] == "connected"
    assert "indexed_documents" in data["database"]
    assert data["database"]["indexed_documents"] >= 12
    assert "services" in data
    assert "llm_provider" in data["services"]


def test_cors_config_parser():
    """Verify CORS origin string and list parsing."""
    s1 = Settings(BACKEND_CORS_ORIGINS=["http://localhost:3000"])
    assert "http://localhost:3000" in s1.BACKEND_CORS_ORIGINS

    s2 = Settings(BACKEND_CORS_ORIGINS="http://localhost:3000,http://example.com")
    assert "http://localhost:3000" in s2.BACKEND_CORS_ORIGINS
    assert "http://example.com" in s2.BACKEND_CORS_ORIGINS


def test_docker_compose_validity():
    """Verify docker-compose.yml structure, services, and healthchecks."""
    root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    compose_path = os.path.join(root_dir, "docker-compose.yml")
    assert os.path.exists(compose_path), "docker-compose.yml must exist at workspace root"

    with open(compose_path, "r") as f:
        compose_data = yaml.safe_load(f)

    services = compose_data.get("services", {})
    assert "db" in services, "db service must be defined"
    assert "backend" in services, "backend service must be defined"
    assert "frontend" in services, "frontend service must be defined"

    # Verify db healthcheck
    assert "healthcheck" in services["db"]
    # Verify backend healthcheck
    assert "healthcheck" in services["backend"]
    # Verify frontend depends on backend
    assert "backend" in services["frontend"].get("depends_on", {})
