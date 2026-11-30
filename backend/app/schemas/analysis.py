from typing import Optional, List
from pydantic import BaseModel, Field

class PaperAnalysisResponse(BaseModel):
    paper_id: str
    paper_title: str
    arxiv_id: Optional[str] = None
    research_problem: str = Field(..., description="The core research problem or scientific challenge addressed")
    methodology: str = Field(..., description="The algorithm, framework, architecture, or empirical setup used")
    key_findings: str = Field(..., description="Primary empirical outcomes, metrics, or theoretical discoveries")
    limitations: str = Field(..., description="Stated limitations, boundary conditions, or failure modes")
    future_research: str = Field(..., description="Open directions, next steps, or unaddressed questions")
    source: str = Field(default="heuristic", description="Analysis engine used: 'llm' or 'heuristic'")

class PaperAnalysisRequest(BaseModel):
    paper_id: Optional[str] = None
    title: Optional[str] = None
    abstract: Optional[str] = None
    full_text: Optional[str] = None

class ComparisonRequest(BaseModel):
    paper_ids: List[str] = Field(..., min_length=2, max_length=15, description="List of paper IDs to cross-compare")
    topic: Optional[str] = Field(default="", description="Optional guiding research topic")

class ComparisonMatrixItem(BaseModel):
    paper_id: str
    paper_title: str
    arxiv_id: Optional[str] = None
    authors: str
    year: Optional[int] = None
    research_problem: str
    methodology: str
    datasets_used: str = "Empirical Evaluation Benchmark"
    key_findings: str
    limitations: str
    future_research: str
    citation_count: int = 0

class ComparisonResponse(BaseModel):
    topic: str
    papers_count: int
    matrix: List[ComparisonMatrixItem]
    synthesis_summary: str
