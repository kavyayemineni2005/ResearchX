import asyncio
import json
from datetime import datetime
from typing import Dict, List, Any, Optional
from app.db.session import SessionLocal
from app.db.crud import add_execution_log

# In-memory subscriber queues for real-time Server-Sent Events (SSE)
_event_subscribers: Dict[str, List[asyncio.Queue]] = {}

def subscribe_to_run(run_id: str) -> asyncio.Queue:
    if run_id not in _event_subscribers:
        _event_subscribers[run_id] = []
    queue = asyncio.Queue()
    _event_subscribers[run_id].append(queue)
    return queue

def unsubscribe_from_run(run_id: str, queue: asyncio.Queue):
    if run_id in _event_subscribers and queue in _event_subscribers[run_id]:
        _event_subscribers[run_id].remove(queue)

def broadcast_event(run_id: str, event_type: str, data: Dict[str, Any]):
    if run_id in _event_subscribers:
        payload = {
            "event": event_type,
            "timestamp": datetime.utcnow().isoformat(),
            **data
        }
        for q in _event_subscribers[run_id]:
            try:
                q.put_nowait(payload)
            except Exception:
                pass

def log_agent_step(
    run_id: str,
    node_name: str,
    level: str,
    message: str,
    data: Optional[Any] = None
):
    """
    Logs an agent thought/action to both the SQLite persistent audit table
    and broadcasts it immediately to active SSE frontend listeners.
    """
    # 1. Broadcast to UI stream
    broadcast_event(run_id, "log", {
        "node_name": node_name,
        "level": level,
        "message": message,
        "data": data
    })

    # 2. Persist to DB audit log
    db = SessionLocal()
    try:
        add_execution_log(
            db=db,
            run_id=run_id,
            node_name=node_name,
            level=level,
            message=message,
            data=data
        )
    finally:
        db.close()
