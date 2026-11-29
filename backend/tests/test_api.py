from fastapi.testclient import TestClient
from app.main import app
from app.db.session import init_db, SessionLocal
from app.db.crud import create_research_run, add_papers_to_run

client = TestClient(app)

def test_health_check_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"

def test_research_endpoints():
    payload = {
        "topic": "Reinforcement Learning with Verifiable Rewards",
        "max_papers": 3,
        "require_approval": False,
        "run_in_background": False # Don't spin background network task in quick test
    }
    create_res = client.post("/api/research/start", json=payload)
    assert create_res.status_code == 200
    run_data = create_res.json()
    assert "id" in run_data
    run_id = run_data["id"]

    # Get run
    get_res = client.get(f"/api/research/{run_id}")
    assert get_res.status_code == 200
    assert get_res.json()["id"] == run_id

    # List runs
    list_res = client.get("/api/research")
    assert list_res.status_code == 200
    assert len(list_res.json()) >= 1

    # Abort run
    abort_res = client.post("/api/research/abort", json={"run_id": run_id})
    assert abort_res.status_code == 200
    assert abort_res.json()["status"] == "aborted"

def test_comparison_endpoint():
    init_db()
    db = SessionLocal()
    run = create_research_run(db, "Test Comparison Topic")
    papers = add_papers_to_run(db, run.id, [
        {
            "source": "arxiv",
            "arxiv_id": "2101.00001",
            "title": "Model A Architecture",
            "authors": "Alice et al.",
            "year": 2021,
            "abstract": "We propose Model A for benchmark evaluation."
        },
        {
            "source": "arxiv",
            "arxiv_id": "2202.00002",
            "title": "Model B Architecture",
            "authors": "Bob et al.",
            "year": 2022,
            "abstract": "We propose Model B which achieves superior latency."
        }
    ])
    p1_id, p2_id = papers[0].id, papers[1].id
    db.close()

    payload = {
        "paper_ids": [p1_id, p2_id],
        "topic": "Model A vs Model B"
    }
    res = client.post("/api/analysis/compare", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["papers_count"] == 2
    assert len(data["matrix"]) == 2
