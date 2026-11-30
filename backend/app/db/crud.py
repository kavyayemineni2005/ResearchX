import json
from datetime import datetime
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from app.db.models import (
    ResearchRun, Paper, PaperAnalysis, Claim, ResearchGap,
    Hypothesis, ExperimentDesign, ExecutionLog
)

def create_research_run(db: Session, topic: str) -> ResearchRun:
    run = ResearchRun(topic=topic, status="discovering")
    db.add(run)
    db.commit()
    db.refresh(run)
    return run

def get_research_run(db: Session, run_id: str) -> Optional[ResearchRun]:
    return db.query(ResearchRun).filter(ResearchRun.id == run_id).first()

def get_all_research_runs(db: Session, limit: int = 50, completed_only: bool = False) -> List[ResearchRun]:
    q = db.query(ResearchRun)
    if completed_only:
        q = q.filter(ResearchRun.status == "completed")
    return q.order_by(ResearchRun.created_at.desc()).limit(limit).all()

def update_run_status(db: Session, run_id: str, status: str, summary: Optional[str] = None) -> Optional[ResearchRun]:
    run = db.query(ResearchRun).filter(ResearchRun.id == run_id).first()
    if run:
        run.status = status
        if summary is not None:
            run.summary = summary
        if status in ("completed", "failed", "aborted"):
            run.completed_at = datetime.utcnow()
        db.commit()
        db.refresh(run)
    return run

def add_papers_to_run(db: Session, run_id: str, papers_data: List[Dict[str, Any]]) -> List[Paper]:
    papers = []
    for p in papers_data:
        paper = Paper(
            run_id=run_id,
            source=p.get("source", "arxiv"),
            arxiv_id=p.get("arxiv_id"),
            doi=p.get("doi"),
            s2_id=p.get("s2_id"),
            title=p.get("title", ""),
            authors=p.get("authors", ""),
            year=p.get("year"),
            abstract=p.get("abstract", ""),
            source_url=p.get("source_url"),
            pdf_url=p.get("pdf_url"),
            citation_count=p.get("citation_count", 0),
            is_selected=p.get("is_selected", True)
        )
        db.add(paper)
        papers.append(paper)
    db.commit()
    for paper in papers:
        db.refresh(paper)
    return papers

def get_papers_by_run(db: Session, run_id: str) -> List[Paper]:
    return db.query(Paper).filter(Paper.run_id == run_id).all()

def get_paper_by_id(db: Session, paper_id: str) -> Optional[Paper]:
    return db.query(Paper).filter(Paper.id == paper_id).first()

def update_paper_download_status(
    db: Session,
    paper_id: str,
    local_path: str,
    is_downloaded: bool = True,
    is_extracted: bool = False
) -> Optional[Paper]:
    paper = db.query(Paper).filter(Paper.id == paper_id).first()
    if paper:
        paper.local_pdf_path = local_path
        paper.is_downloaded = is_downloaded
        paper.is_extracted = is_extracted
        db.commit()
        db.refresh(paper)
    return paper

# --- Paper Analysis CRUD ---
def save_or_update_paper_analysis(
    db: Session,
    paper_id: str,
    research_problem: str,
    methodology: str,
    key_findings: str,
    limitations: str,
    future_research: str
) -> PaperAnalysis:
    analysis = db.query(PaperAnalysis).filter(PaperAnalysis.paper_id == paper_id).first()
    if analysis:
        analysis.research_problem = research_problem
        analysis.methodology = methodology
        analysis.key_findings = key_findings
        analysis.limitations = limitations
        analysis.future_research = future_research
        analysis.extracted_at = datetime.utcnow()
    else:
        analysis = PaperAnalysis(
            paper_id=paper_id,
            research_problem=research_problem,
            methodology=methodology,
            key_findings=key_findings,
            limitations=limitations,
            future_research=future_research
        )
        db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return analysis

def get_paper_analysis(db: Session, paper_id: str) -> Optional[PaperAnalysis]:
    return db.query(PaperAnalysis).filter(PaperAnalysis.paper_id == paper_id).first()

# --- Claims CRUD ---
def add_claims_to_paper(db: Session, paper_id: str, claims_data: List[Dict[str, Any]]) -> List[Claim]:
    claims = []
    for c in claims_data:
        claim = Claim(
            paper_id=paper_id,
            section_name=c.get("section_name", "General"),
            claim_text=c.get("claim_text", ""),
            quote_snippet=c.get("quote_snippet"),
            page_number=c.get("page_number", 1),
            confidence=c.get("confidence", "high")
        )
        db.add(claim)
        claims.append(claim)
    db.commit()
    for claim in claims:
        db.refresh(claim)
    return claims

def get_claims_by_paper(db: Session, paper_id: str) -> List[Claim]:
    return db.query(Claim).filter(Claim.paper_id == paper_id).all()

# --- Research Gaps CRUD ---
def add_gaps_to_run(db: Session, run_id: str, gaps_data: List[Dict[str, Any]]) -> List[ResearchGap]:
    gaps = []
    for g in gaps_data:
        gap = ResearchGap(
            run_id=run_id,
            title=g.get("title", ""),
            description=g.get("description", ""),
            gap_category=g.get("gap_category", "Methodological Limitation"),
            supporting_evidence=json.dumps(g.get("supporting_evidence", []))
        )
        db.add(gap)
        gaps.append(gap)
    db.commit()
    for gap in gaps:
        db.refresh(gap)
    return gaps

def get_gaps_by_run(db: Session, run_id: str) -> List[ResearchGap]:
    return db.query(ResearchGap).filter(ResearchGap.run_id == run_id).all()

# --- Hypotheses & Experiments CRUD ---
def add_hypothesis_with_experiment(
    db: Session,
    run_id: str,
    gap_id: Optional[str],
    hypothesis_data: Dict[str, Any],
    experiment_data: Dict[str, Any]
) -> Hypothesis:
    hypo = Hypothesis(
        run_id=run_id,
        gap_id=gap_id,
        title=hypothesis_data.get("title", ""),
        hypothesis_statement=hypothesis_data.get("hypothesis_statement", ""),
        rationale=hypothesis_data.get("rationale", ""),
        confidence_score=hypothesis_data.get("confidence_score", "medium")
    )
    db.add(hypo)
    db.commit()
    db.refresh(hypo)

    exp = ExperimentDesign(
        hypothesis_id=hypo.id,
        methodology=experiment_data.get("methodology", ""),
        datasets=experiment_data.get("datasets", ""),
        baselines=experiment_data.get("baselines", ""),
        evaluation_metrics=experiment_data.get("evaluation_metrics", ""),
        expected_outcomes=experiment_data.get("expected_outcomes", "")
    )
    db.add(exp)
    db.commit()
    return hypo

def get_hypotheses_by_run(db: Session, run_id: str) -> List[Hypothesis]:
    return db.query(Hypothesis).filter(Hypothesis.run_id == run_id).all()

def get_experiments_by_hypothesis(db: Session, hypothesis_id: str) -> List[ExperimentDesign]:
    return db.query(ExperimentDesign).filter(ExperimentDesign.hypothesis_id == hypothesis_id).all()

# --- Execution Logs CRUD ---
def add_execution_log(
    db: Session,
    run_id: str,
    node_name: str,
    level: str,
    message: str,
    data: Optional[Any] = None
) -> ExecutionLog:
    log_entry = ExecutionLog(
        run_id=run_id,
        node_name=node_name,
        level=level,
        message=message,
        data_json=json.dumps(data) if data is not None else None
    )
    db.add(log_entry)
    db.commit()
    db.refresh(log_entry)
    return log_entry

def get_logs_by_run(db: Session, run_id: str) -> List[ExecutionLog]:
    return db.query(ExecutionLog).filter(ExecutionLog.run_id == run_id).order_by(ExecutionLog.id.asc()).all()
