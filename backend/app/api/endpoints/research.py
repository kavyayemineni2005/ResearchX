import asyncio
import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.crud import (
    create_research_run, get_research_run, get_all_research_runs,
    get_papers_by_run, get_claims_by_paper, get_gaps_by_run,
    get_hypotheses_by_run, get_experiments_by_hypothesis,
    get_paper_analysis
)
from app.schemas.research import StartResearchRequest, ApproveRequest, AbortRequest, ResearchRunResponse
from app.schemas.dossier import (
    ResearchDossierResponse, ComparisonMatrixRow, GapResponse,
    HypothesisResponse, ExperimentDesignResponse, SupportingEvidenceItem
)
from app.schemas.paper import PaperResponse
from app.agent.runner import run_autonomous_agent, abort_run, approve_run, active_states
from app.services import comparison_service

router = APIRouter(prefix="/research", tags=["Research"])

@router.post("/start", response_model=ResearchRunResponse)
def start_research(request: StartResearchRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    run = create_research_run(db, request.topic)
    
    if request.run_in_background:
        background_tasks.add_task(
            run_autonomous_agent,
            run_id=run.id,
            topic=request.topic,
            max_papers=request.max_papers,
            require_approval=request.require_approval
        )

    return ResearchRunResponse(
        id=run.id,
        topic=run.topic,
        status=run.status,
        created_at=run.created_at.isoformat(),
        papers_count=0,
        gaps_count=0,
        hypotheses_count=0
    )

@router.get("", response_model=List[ResearchRunResponse])
def list_runs(completed_only: bool = False, limit: int = 50, db: Session = Depends(get_db)):
    runs = get_all_research_runs(db, limit=limit, completed_only=completed_only)
    response = []
    for r in runs:
        response.append(ResearchRunResponse(
            id=r.id,
            topic=r.topic,
            status=r.status,
            summary=r.summary,
            created_at=r.created_at.isoformat(),
            completed_at=r.completed_at.isoformat() if r.completed_at else None,
            papers_count=len(r.papers),
            gaps_count=len(r.gaps),
            hypotheses_count=len(r.hypotheses)
        ))
    return response

@router.get("/{run_id}", response_model=ResearchRunResponse)
def get_run(run_id: str, db: Session = Depends(get_db)):
    run = get_research_run(db, run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Research run not found")
    
    return ResearchRunResponse(
        id=run.id,
        topic=run.topic,
        status=run.status,
        summary=run.summary,
        created_at=run.created_at.isoformat(),
        completed_at=run.completed_at.isoformat() if run.completed_at else None,
        papers_count=len(run.papers),
        gaps_count=len(run.gaps),
        hypotheses_count=len(run.hypotheses)
    )

@router.post("/approve")
def approve_checkpoint(request: ApproveRequest):
    approve_run(request.run_id, request.approved_paper_ids)
    return {"status": "resumed", "run_id": request.run_id, "approved_count": len(request.approved_paper_ids)}

@router.post("/abort")
def abort_checkpoint(request: AbortRequest):
    abort_run(request.run_id)
    return {"status": "aborted", "run_id": request.run_id}

@router.get("/{run_id}/dossier", response_model=ResearchDossierResponse)
def get_dossier(run_id: str, db: Session = Depends(get_db)):
    run = get_research_run(db, run_id)
    if not run:
        raise HTTPException(status_code=404, detail="Research run not found")

    papers = get_papers_by_run(db, run_id)
    paper_responses = []
    claims_map = {}
    analyses_map = {}
    papers_dict_list = []

    for p in papers:
        claims = get_claims_by_paper(db, p.id)
        claims_map[p.id] = [{
            "section_name": c.section_name,
            "claim_text": c.claim_text,
            "quote_snippet": c.quote_snippet
        } for c in claims]

        p_dict = {
            "id": p.id,
            "title": p.title,
            "arxiv_id": p.arxiv_id,
            "authors": p.authors,
            "year": p.year,
            "abstract": p.abstract,
            "citation_count": p.citation_count
        }
        papers_dict_list.append(p_dict)

        analysis = get_paper_analysis(db, p.id)
        if analysis:
            analyses_map[p.id] = {
                "research_problem": analysis.research_problem,
                "methodology": analysis.methodology,
                "key_findings": analysis.key_findings,
                "limitations": analysis.limitations,
                "future_research": analysis.future_research
            }

        paper_responses.append(PaperResponse(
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

    # Compile comparative matrix using comparison_service
    comp_res = comparison_service.compare_papers(
        topic=run.topic,
        papers_data=papers_dict_list,
        analyses_map=analyses_map,
        claims_map=claims_map
    )
    matrix = [
        ComparisonMatrixRow(
            paper_id=row.paper_id,
            paper_title=row.paper_title,
            arxiv_id=row.arxiv_id,
            authors=row.authors,
            year=row.year,
            research_problem=row.research_problem,
            core_methodology=row.methodology,
            datasets_used=row.datasets_used,
            key_findings=row.key_findings,
            limitations=row.limitations,
            future_research=row.future_research
        )
        for row in comp_res.matrix
    ]

    # Compile gaps with parsed supporting evidence
    gaps_records = get_gaps_by_run(db, run_id)
    gaps_responses = []
    for g in gaps_records:
        ev_items = []
        if g.supporting_evidence:
            try:
                raw_ev = json.loads(g.supporting_evidence)
                for item in raw_ev:
                    ev_items.append(SupportingEvidenceItem(
                        paper_id=item.get("paper_id", ""),
                        paper_title=item.get("paper_title", ""),
                        arxiv_id=item.get("arxiv_id"),
                        section=item.get("section", "Abstract"),
                        quote=item.get("quote", "")
                    ))
            except Exception:
                pass

        gaps_responses.append(GapResponse(
            id=g.id,
            title=g.title,
            description=g.description,
            gap_category=g.gap_category,
            supporting_evidence=ev_items
        ))

    # Compile hypotheses with experiments
    hypotheses_records = get_hypotheses_by_run(db, run_id)
    hypo_responses = []
    for h in hypotheses_records:
        exps = get_experiments_by_hypothesis(db, h.id)
        exp_responses = [
            ExperimentDesignResponse(
                id=e.id,
                methodology=e.methodology,
                datasets=e.datasets,
                baselines=e.baselines,
                evaluation_metrics=e.evaluation_metrics,
                expected_outcomes=e.expected_outcomes
            ) for e in exps
        ]
        hypo_responses.append(HypothesisResponse(
            id=h.id,
            gap_id=h.gap_id,
            title=h.title,
            hypothesis_statement=h.hypothesis_statement,
            rationale=h.rationale,
            confidence_score=h.confidence_score,
            experiments=exp_responses
        ))

    return ResearchDossierResponse(
        run=ResearchRunResponse(
            id=run.id,
            topic=run.topic,
            status=run.status,
            summary=run.summary,
            created_at=run.created_at.isoformat(),
            completed_at=run.completed_at.isoformat() if run.completed_at else None,
            papers_count=len(paper_responses),
            gaps_count=len(gaps_responses),
            hypotheses_count=len(hypo_responses)
        ),
        papers=paper_responses,
        comparison_matrix=matrix,
        gaps=gaps_responses,
        hypotheses=hypo_responses,
        summary=run.summary or comp_res.synthesis_summary
    )
