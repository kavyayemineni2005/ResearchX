import asyncio
import json
from datetime import datetime
from typing import Dict, List, Any, Optional, Set
from sqlalchemy.orm import Session
from app.db.crud import add_execution_log, get_logs_by_run
from app.db.session import SessionLocal

class ExecutionLogService:
    def __init__(self):
        # In-memory pub-sub channels for SSE streaming keyed by run_id
        self._subscribers: Dict[str, Set[asyncio.Queue]] = {}

    def log(
        self,
        run_id: str,
        node_name: str,
        level: str,
        message: str,
        data: Optional[Any] = None
    ):
        """
        Persists log entry to SQLite and broadcasts to active SSE streams.
        """
        # 1. Persist to DB
        db = SessionLocal()
        try:
            add_execution_log(db, run_id, node_name, level, message, data)
        finally:
            db.close()

        # 2. Broadcast to subscribers
        self.broadcast(run_id, "agent_step", {
            "timestamp": datetime.utcnow().isoformat(),
            "node_name": node_name,
            "level": level,
            "message": message,
            "data": data
        })

    def get_logs(self, run_id: str) -> List[Dict[str, Any]]:
        """
        Retrieves all historical execution logs for a session from SQLite.
        """
        db = SessionLocal()
        try:
            records = get_logs_by_run(db, run_id)
            logs = []
            for r in records:
                parsed_data = None
                if r.data_json:
                    try:
                        parsed_data = json.loads(r.data_json)
                    except Exception:
                        parsed_data = r.data_json
                logs.append({
                    "id": r.id,
                    "run_id": r.run_id,
                    "timestamp": r.timestamp.isoformat() if r.timestamp else "",
                    "node_name": r.node_name,
                    "level": r.level,
                    "message": r.message,
                    "data": parsed_data
                })
            return logs
        finally:
            db.close()

    def subscribe(self, run_id: str) -> asyncio.Queue:
        queue: asyncio.Queue = asyncio.Queue()
        if run_id not in self._subscribers:
            self._subscribers[run_id] = set()
        self._subscribers[run_id].add(queue)
        return queue

    def unsubscribe(self, run_id: str, queue: asyncio.Queue):
        if run_id in self._subscribers:
            self._subscribers[run_id].discard(queue)
            if not self._subscribers[run_id]:
                del self._subscribers[run_id]

    def broadcast(self, run_id: str, event_type: str, payload: Any):
        if run_id not in self._subscribers:
            return

        message = {
            "event": event_type,
            "run_id": run_id,
            "payload": payload
        }

        dead_queues = set()
        for q in self._subscribers[run_id]:
            try:
                q.put_nowait(message)
            except asyncio.QueueFull:
                dead_queues.add(q)

        for dq in dead_queues:
            self._subscribers[run_id].discard(dq)

execution_log_service = ExecutionLogService()
