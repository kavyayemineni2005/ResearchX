from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class AgentState(BaseModel):
    run_id: str
    topic: str
    status: str = "discovering" # discovering, awaiting_approval, ingesting, analyzing, gaps, hypothesizing, verifying, completed, failed, aborted
    current_step: str = "Initialized"
    require_approval: bool = True
    max_papers: int = 5
    is_aborted: bool = False
    
    # Paper and extraction artifacts
    candidate_papers: List[Dict[str, Any]] = Field(default_factory=list)
    approved_paper_ids: List[str] = Field(default_factory=list)
    extracted_papers: List[Dict[str, Any]] = Field(default_factory=list)
    claims_map: Dict[str, List[Dict[str, Any]]] = Field(default_factory=dict) # paper_id -> claims
    
    # Synthesis artifacts
    comparison_matrix: List[Dict[str, Any]] = Field(default_factory=list)
    gaps: List[Dict[str, Any]] = Field(default_factory=list)
    hypotheses: List[Dict[str, Any]] = Field(default_factory=list)
    
    error: Optional[str] = None
