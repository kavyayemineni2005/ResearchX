from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.crud import get_paper_by_id, get_paper_analysis, get_claims_by_paper, save_or_update_paper_analysis
from app.schemas.analysis import (
    PaperAnalysisResponse, PaperAnalysisRequest,
    ComparisonRequest, ComparisonResponse
)
from app.services.paper_analysis_service import paper_analysis_service
from app.services.comparison_service import comparison_service
from app.services.pdf_service import pdf_service

router = APIRouter(prefix="/analysis", tags=["Analysis"])

@router.get("/paper/{paper_id}", response_model=PaperAnalysisResponse)
def get_or_extract_paper_analysis(paper_id: str, db: Session = Depends(get_db)):
    """
    Retrieves or extracts 5 core facets for a paper:
    - Research problem
    - Methodology
    - Key findings
    - Limitations
    - Future research directions
    """
    paper = get_paper_by_id(db, paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")

    existing = get_paper_analysis(db, paper_id)
    if existing:
        return PaperAnalysisResponse(
            paper_id=paper.id,
            paper_title=paper.title,
            arxiv_id=paper.arxiv_id,
            research_problem=existing.research_problem,
            methodology=existing.methodology,
            key_findings=existing.key_findings,
            limitations=existing.limitations,
            future_research=existing.future_research,
            source="sqlite"
        )

    # Perform on-demand extraction
    claims = get_claims_by_paper(db, paper_id)
    claims_data = [{
        "section_name": c.section_name,
        "claim_text": c.claim_text,
        "quote_snippet": c.quote_snippet
    } for c in claims]

    sections = {}
    if paper.local_pdf_path:
        extracted = pdf_service.extract_and_sanitize(paper.local_pdf_path)
        sections = extracted.get("section_texts", {})

    analysis = paper_analysis_service.analyze_paper(
        paper_id=paper.id,
        title=paper.title,
        abstract=paper.abstract or "",
        sections=sections,
        claims=claims_data,
        arxiv_id=paper.arxiv_id
    )

    # Persist to DB
    save_or_update_paper_analysis(
        db=db,
        paper_id=paper.id,
        research_problem=analysis.research_problem,
        methodology=analysis.methodology,
        key_findings=analysis.key_findings,
        limitations=analysis.limitations,
        future_research=analysis.future_research
    )

    return analysis

@router.post("/compare", response_model=ComparisonResponse)
def compare_papers(request: ComparisonRequest, db: Session = Depends(get_db)):
    """
    Multi-paper comparison service.
    Generates a structured cross-paper matrix across methodologies, benchmarks, findings, and limitations.
    """
    papers_data = []
    analyses_map = {}
    claims_map = {}

    for p_id in request.paper_ids:
        paper = get_paper_by_id(db, p_id)
        if not paper:
            continue

        papers_data.append({
            "id": paper.id,
            "title": paper.title,
            "arxiv_id": paper.arxiv_id,
            "authors": paper.authors,
            "year": paper.year,
            "abstract": paper.abstract,
            "citation_count": paper.citation_count
        })

        analysis = get_paper_analysis(db, paper.id)
        if analysis:
            analyses_map[paper.id] = {
                "research_problem": analysis.research_problem,
                "methodology": analysis.methodology,
                "key_findings": analysis.key_findings,
                "limitations": analysis.limitations,
                "future_research": analysis.future_research
            }

        claims = get_claims_by_paper(db, paper.id)
        claims_map[paper.id] = [{
            "section_name": c.section_name,
            "claim_text": c.claim_text,
            "quote_snippet": c.quote_snippet
        } for c in claims]

    if not papers_data:
        raise HTTPException(status_code=400, detail="None of the specified paper IDs were found in the database.")

    return comparison_service.compare_papers(
        topic=request.topic or "Multi-Paper Research Comparison",
        papers_data=papers_data,
        analyses_map=analyses_map,
        claims_map=claims_map
    )
