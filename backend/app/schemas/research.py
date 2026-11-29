from typing import Optional, List, Any
from datetime import datetime
from pydantic import BaseModel, Field

class StartResearchRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=500, description="Research topic or scientific question")
    max_papers: int = Field(default=5, ge=1, le=15)
    require_approval: bool = Field(default=True, description="Prompt human approval before downloading & deep extraction")
    run_in_background: bool = Field(default=True, description="Whether to spawn autonomous agent immediately")
    provider: Optional[str] = Field(default="auto", description="LLM provider: 'gemini', 'openai', or 'auto'")

class ApproveRequest(BaseModel):
    run_id: str
    approved_paper_ids: List[str] = Field(default_factory=list, description="IDs of papers approved for deep extraction")

class AbortRequest(BaseModel):
    run_id: str

class ExecutionLogItem(BaseModel):
    id: Optional[int] = None
    timestamp: str
    node_name: str
    level: str
    message: str
    data: Optional[Any] = None

class ResearchRunResponse(BaseModel):
    id: str
    topic: str
    status: str
    summary: Optional[str] = None
    created_at: str
    completed_at: Optional[str] = None
    papers_count: int = 0
    gaps_count: int = 0
    hypotheses_count: int = 0
