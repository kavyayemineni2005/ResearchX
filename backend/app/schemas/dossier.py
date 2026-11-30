from typing import Optional, List
from pydantic import BaseModel
from app.schemas.paper import PaperResponse
from app.schemas.research import ResearchRunResponse

class SupportingEvidenceItem(BaseModel):
    paper_id: str
    paper_title: str
    arxiv_id: Optional[str] = None
    section: str
    quote: str

class GapResponse(BaseModel):
    id: str
    title: str
    description: str
    gap_category: str
    supporting_evidence: List[SupportingEvidenceItem] = []

class ExperimentDesignResponse(BaseModel):
    id: str
    methodology: str
    datasets: str
    baselines: str
    evaluation_metrics: str
    expected_outcomes: str

class HypothesisResponse(BaseModel):
    id: str
    gap_id: Optional[str] = None
    title: str
    hypothesis_statement: str
    rationale: str
    confidence_score: str
    experiments: List[ExperimentDesignResponse] = []

class ComparisonMatrixRow(BaseModel):
    paper_id: Optional[str] = None
    paper_title: str
    arxiv_id: Optional[str] = None
    authors: str
    year: Optional[int] = None
    research_problem: Optional[str] = None
    core_methodology: str
    datasets_used: str
    key_findings: str
    limitations: str
    future_research: Optional[str] = None

class ResearchDossierResponse(BaseModel):
    run: ResearchRunResponse
    papers: List[PaperResponse] = []
    comparison_matrix: List[ComparisonMatrixRow] = []
    gaps: List[GapResponse] = []
    hypotheses: List[HypothesisResponse] = []
    summary: Optional[str] = None
