from app.db.session import init_db, SessionLocal
from app.db.crud import (
    create_research_run, get_research_run, add_papers_to_run,
    get_papers_by_run, save_or_update_paper_analysis, get_paper_analysis,
    add_claims_to_paper, get_claims_by_paper, add_execution_log, get_logs_by_run
)

def test_sqlite_crud_cycle():
    init_db()
    db = SessionLocal()
    try:
        # 1. Research session
        run = create_research_run(db, "Direct Preference Optimization in Multi-Turn Reasoning")
        assert run.id is not None
        assert run.status == "discovering"

        # 2. Add paper
        papers_data = [{
            "source": "arxiv",
            "arxiv_id": "2305.18290",
            "doi": "10.1234/dpo.2023",
            "s2_id": "s2_999",
            "title": "Direct Preference Optimization",
            "authors": "Rafael Rafailov, Archit Sharma",
            "year": 2023,
            "abstract": "We introduce DPO for preference learning.",
            "source_url": "https://arxiv.org/abs/2305.18290",
            "pdf_url": "https://arxiv.org/pdf/2305.18290.pdf",
            "citation_count": 450
        }]
        saved_papers = add_papers_to_run(db, run.id, papers_data)
        assert len(saved_papers) == 1
        p_id = saved_papers[0].id

        # 3. Paper Analysis
        analysis = save_or_update_paper_analysis(
            db=db,
            paper_id=p_id,
            research_problem="Complexity and instability in standard RLHF pipelines.",
            methodology="Implicit reward formulation derived via closed-form policy optimization.",
            key_findings="Outperforms PPO on human preference benchmarks without a separate reward model.",
            limitations="Sensitive to distribution shifts in negative sample pairs.",
            future_research="Investigation into iterative online DPO updates."
        )
        assert analysis.paper_id == p_id

        fetched_analysis = get_paper_analysis(db, p_id)
        assert fetched_analysis is not None
        assert "RLHF" in fetched_analysis.research_problem

        # 4. Claims
        claims = add_claims_to_paper(db, p_id, [{
            "section_name": "Results",
            "claim_text": "DPO achieves 72.4% win-rate against PPO baselines.",
            "quote_snippet": "72.4% win-rate",
            "page_number": 5
        }])
        assert len(claims) == 1

        # 5. Execution Logs
        log = add_execution_log(db, run.id, "TestNode", "INFO", "Discovery completed successfully.")
        assert log.id is not None
        logs = get_logs_by_run(db, run.id)
        assert len(logs) >= 1
    finally:
        db.close()
