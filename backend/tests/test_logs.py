from app.db.session import init_db, SessionLocal
from app.db.crud import create_research_run
from app.services.execution_log_service import execution_log_service

def test_execution_log_service():
    init_db()
    db = SessionLocal()
    run = create_research_run(db, "Test Log Run")
    run_id = run.id
    db.close()

    queue = execution_log_service.subscribe(run_id)

    # Log an event
    execution_log_service.log(
        run_id=run_id,
        node_name="DiscoveryNode",
        level="INFO",
        message="Discovery step initiated.",
        data={"query": "test query"}
    )

    # Check SSE queue received event immediately via get_nowait
    assert not queue.empty()
    event = queue.get_nowait()
    assert event["event"] == "agent_step"
    assert event["run_id"] == run_id
    assert event["payload"]["node_name"] == "DiscoveryNode"

    # Verify SQLite persistence
    logs = execution_log_service.get_logs(run_id)
    assert len(logs) >= 1
    assert logs[-1]["node_name"] == "DiscoveryNode"

    execution_log_service.unsubscribe(run_id, queue)
