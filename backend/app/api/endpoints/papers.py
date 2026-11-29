import os
from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.crud import get_papers_by_run, get_paper_by_id, get_claims_by_paper
from app.schemas.paper import PaperResponse, PaperDetailResponse, ClaimResponse, PaperMetadata, PaperSearchRequest
from app.services.discovery_service import discovery_service

router = APIRouter(prefix="/papers", tags=["Papers"])

@router.get("/search", response_model=List[PaperMetadata])
def search_papers(
    query: str = Query(..., min_length=2, description="Search query or research topic"),
    max_results: int = Query(default=5, ge=1, le=20),
    use_semantic_scholar: bool = Query(default=True)
):
    """
    Direct research paper discovery using arXiv and Semantic Scholar with graceful fallback.
    Never fabricates papers or citations.
    """
    return discovery_service.discover_papers(
        query=query,
        max_results=max_results,
        use_semantic_scholar=use_semantic_scholar
    )

@router.get("/run/{run_id}", response_model=List[PaperResponse])
def get_papers_for_run(run_id: str, db: Session = Depends(get_db)):
    papers = get_papers_by_run(db, run_id)
    result = []
    for p in papers:
        claims = get_claims_by_paper(db, p.id)
        result.append(PaperResponse(
            id=p.id,
            run_id=p.run_id,
            source=p.source,
            arxiv_id=p.arxiv_id,
            doi=p.doi,
            title=p.title,
            authors=p.authors,
            year=p.year,
            abstract=p.abstract,
            source_url=p.source_url,
            pdf_url=p.pdf_url,
            is_downloaded=p.is_downloaded,
            is_extracted=p.is_extracted,
            is_selected=p.is_selected,
            citation_count=p.citation_count,
            claims_count=len(claims)
        ))
    return result

@router.get("/{paper_id}", response_model=PaperDetailResponse)
def get_paper_detail(paper_id: str, db: Session = Depends(get_db)):
    paper = get_paper_by_id(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    
    claims = get_claims_by_paper(db, paper_id)
    claim_responses = [
        ClaimResponse(
            id=c.id,
            paper_id=c.paper_id,
            section_name=c.section_name,
            claim_text=c.claim_text,
            quote_snippet=c.quote_snippet,
            page_number=c.page_number,
            confidence=c.confidence
        ) for c in claims
    ]

    return PaperDetailResponse(
        id=paper.id,
        run_id=paper.run_id,
        source=paper.source,
        arxiv_id=paper.arxiv_id,
        doi=paper.doi,
        title=paper.title,
        authors=paper.authors,
        year=paper.year,
        abstract=paper.abstract,
        source_url=paper.source_url,
        pdf_url=paper.pdf_url,
        is_downloaded=paper.is_downloaded,
        is_extracted=paper.is_extracted,
        is_selected=paper.is_selected,
        citation_count=paper.citation_count,
        claims_count=len(claims),
        claims=claim_responses
    )

@router.get("/{paper_id}/pdf")
def download_local_pdf(paper_id: str, db: Session = Depends(get_db)):
    paper = get_paper_by_id(db, paper_id)
    if not paper or not paper.local_pdf_path or not os.path.exists(paper.local_pdf_path):
        raise HTTPException(status_code=404, detail="Local PDF file not found")
    return FileResponse(paper.local_pdf_path, media_type="application/pdf", filename=f"{paper.arxiv_id or 'paper'}.pdf")
