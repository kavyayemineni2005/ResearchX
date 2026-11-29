import asyncio
import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.crud import get_logs_by_run
from app.schemas.research import ExecutionLogItem
from app.services.execution_log_service import execution_log_service

router = APIRouter(prefix="/logs", tags=["Logs"])

@router.get("/{run_id}", response_model=List[ExecutionLogItem])
def get_execution_logs(run_id: str, db: Session = Depends(get_db)):
    """
    Returns stored audit logs for a research session.
    """
    logs = get_logs_by_run(db, run_id)
    result = []
    for l in logs:
        data_parsed = None
        if l.data_json:
            try:
                data_parsed = json.loads(l.data_json)
            except Exception:
                data_parsed = l.data_json
        result.append(ExecutionLogItem(
            id=l.id,
            timestamp=l.timestamp.isoformat(),
            node_name=l.node_name,
            level=l.level,
            message=l.message,
            data=data_parsed
        ))
    return result

@router.get("/{run_id}/stream")
async def stream_execution_logs(run_id: str):
    """
    Server-Sent Events (SSE) endpoint: streams real-time execution steps and thoughts.
    """
    queue = execution_log_service.subscribe(run_id)

    async def event_generator():
        try:
            # Send initial connection confirmation
            yield f"data: {json.dumps({'event': 'connected', 'run_id': run_id})}\n\n"
            while True:
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=15.0)
                    yield f"data: {json.dumps(event)}\n\n"
                except asyncio.TimeoutError:
                    # Heartbeat keep-alive
                    yield f": keepalive\n\n"
        except asyncio.CancelledError:
            pass
        finally:
            execution_log_service.unsubscribe(run_id, queue)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
