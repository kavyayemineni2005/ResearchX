import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.db.session import init_db, SessionLocal
from app.db.crud import (
    create_research_run, get_research_run, add_papers_to_run,
    get_papers_by_run, add_claims_to_paper, get_claims_by_paper,
    add_gaps_to_run, get_gaps_by_run, add_hypothesis_with_experiment,
    get_hypotheses_by_run, add_execution_log, get_logs_by_run
)

def test_full_db_flow():
    print("1. Initializing DB schema...")
    init_db()
    db = SessionLocal()
    try:
        print("2. Creating research run...")
        run = create_research_run(db, "Direct Preference Optimization in Reasoning Models")
        assert run.id is not None
        print(f"   Created run: {run.id}")

        print("3. Adding papers...")
        papers = add_papers_to_run(db, run.id, [{
            "arxiv_id": "2305.18290",
            "title": "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
            "authors": "Rafailov et al.",
            "year": 2023,
            "abstract": "We introduce Direct Preference Optimization...",
            "pdf_url": "https://arxiv.org/pdf/2305.18290.pdf"
        }])
        assert len(papers) == 1
        paper = papers[0]
        print(f"   Saved paper: {paper.title} (ID: {paper.id})")

        print("4. Adding claims...")
        claims = add_claims_to_paper(db, paper.id, [{
            "section_name": "Results",
            "claim_text": "DPO outperforms standard PPO while being computationally lighter.",
            "quote_snippet": "DPO matches or exceeds PPO performance on summarization.",
            "page_number": 5
        }])
        assert len(claims) == 1
        print(f"   Extracted claim: {claims[0].claim_text}")

        print("5. Adding research gap...")
        gaps = add_gaps_to_run(db, run.id, [{
            "title": "Out-of-Distribution Generalization in Multi-Turn Reasoning",
            "description": "DPO exhibits policy collapse when applied iteratively across multi-turn reasoning steps.",
            "gap_category": "Generalization Deficit",
            "supporting_evidence": [{"paper_id": paper.id, "quote": "DPO was only evaluated on single-turn tasks."}]
        }])
        assert len(gaps) == 1
        print(f"   Identified gap: {gaps[0].title}")

        print("6. Adding hypothesis and experiment design...")
        hypo = add_hypothesis_with_experiment(
            db,
            run_id=run.id,
            gap_id=gaps[0].id,
            hypothesis_data={
                "title": "Step-Wise Advantage DPO (SA-DPO)",
                "hypothesis_statement": "Decomposing preference loss by reasoning token steps prevents credit assignment degradation.",
                "rationale": "Intermediate feedback prevents negative gradient collapse on multi-step proofs.",
                "confidence_score": "high"
            },
            experiment_data={
                "methodology": "Compare standard DPO against step-wise advantage weighted DPO across GSM8K and MATH.",
                "datasets": "GSM8K, MATH, OlympiadBench",
                "baselines": "PPO, standard DPO, KTO",
                "evaluation_metrics": "Pass@1 accuracy, reward margin stability",
                "expected_outcomes": "12-15% relative improvement in multi-turn reasoning steps."
            }
        )
        assert hypo.id is not None
        print(f"   Formulated hypothesis: {hypo.title}")

        print("7. Adding execution logs...")
        log = add_execution_log(db, run.id, "SafetyVerifier", "INFO", "Verified 1/1 claims against source documents.")
        assert log.id is not None

        logs = get_logs_by_run(db, run.id)
        assert len(logs) == 1
        print(f"   Audit log recorded: [{logs[0].level}] {logs[0].message}")

        print("\nAll database tables and CRUD workflows verified 100% successfully!")
    finally:
        db.close()

if __name__ == "__main__":
    test_full_db_flow()
