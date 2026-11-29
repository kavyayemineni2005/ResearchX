import pytest
from app.db.session import init_db, SessionLocal
from app.db.crud import create_research_run, get_research_run

def test_init_and_run_creation():
    init_db()
    db = SessionLocal()
    try:
        run = create_research_run(db, "Testing Autonomous Research Agent")
        assert run.id is not None
        assert run.topic == "Testing Autonomous Research Agent"
        assert run.status == "discovering"

        fetched = get_research_run(db, run.id)
        assert fetched is not None
        assert fetched.id == run.id
    finally:
        db.close()
