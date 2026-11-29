from typing import Optional, List
from pydantic import BaseModel, Field, HttpUrl

class PaperMetadata(BaseModel):
    source: str = Field(default="arxiv", description="Source provider: 'arxiv' or 'semantic_scholar'")
    arxiv_id: Optional[str] = None
    doi: Optional[str] = None
    s2_id: Optional[str] = None
    title: str
    authors: str
    year: Optional[int] = None
    abstract: Optional[str] = None
    source_url: Optional[str] = None
    pdf_url: Optional[str] = None
    citation_count: int = 0
    is_selected: bool = True

class PaperSearchRequest(BaseModel):
    query: str = Field(..., min_length=2, max_length=500, description="Search keywords or scientific query")
    max_results: int = Field(default=5, ge=1, le=20)
    use_semantic_scholar: bool = Field(default=True, description="Query Semantic Scholar alongside arXiv")

class ClaimResponse(BaseModel):
    id: str
    paper_id: str
    section_name: str
    claim_text: str
    quote_snippet: Optional[str] = None
    page_number: int
    confidence: str

class PaperResponse(BaseModel):
    id: str
    run_id: str
    source: str
    arxiv_id: Optional[str] = None
    doi: Optional[str] = None
    title: str
    authors: str
    year: Optional[int] = None
    abstract: Optional[str] = None
    source_url: Optional[str] = None
    pdf_url: Optional[str] = None
    is_downloaded: bool
    is_extracted: bool
    is_selected: bool
    citation_count: int
    claims_count: int = 0

class PaperDetailResponse(PaperResponse):
    claims: List[ClaimResponse] = []
