import pytest
from unittest.mock import patch
from app.db.session import init_db, SessionLocal
from app.db.crud import (
    create_research_run, get_research_run, get_papers_by_run,
    get_gaps_by_run, get_hypotheses_by_run, get_logs_by_run
)
from app.agent.runner import run_autonomous_agent
from app.schemas.paper import PaperMetadata

@pytest.mark.asyncio
async def test_agent_autonomous_cycle():
    init_db()
    db = SessionLocal()
    run = create_research_run(db, "Direct Preference Optimization in LLMs")
    run_id = run.id
    db.close()

    sample_papers = [
        PaperMetadata(
            source="arxiv",
            arxiv_id="2305.18290",
            title="Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
            authors="Rafael Rafailov, Archit Sharma, Eric Mitchell, Stefano Ermon, Christopher D. Manning, Chelsea Finn",
            year=2023,
            abstract="While standard reinforcement learning from human feedback (RLHF) is complex and often unstable, we introduce Direct Preference Optimization (DPO), an algorithm to implicitly optimize the policy under a Bradley-Terry model. DPO eliminates the need for fitting a reward model, sampling from the LM during fine-tuning, or performing significant hyperparameter tuning. Experiments show that DPO can fine-tune LMs as well as or better than existing algorithms. Notably, DPO fine-tuning controls the sentiment of generations and improves response quality in summarization and dialogue.",
            source_url="https://arxiv.org/abs/2305.18290",
            pdf_url="https://arxiv.org/pdf/2305.18290.pdf",
            citation_count=450
        ),
        PaperMetadata(
            source="arxiv",
            arxiv_id="2402.01306",
            title="KTO: Model Alignment as Prospect Theoretic Optimization",
            authors="Kawin Ethayarajh, Winnie Xu, Niklas Muennighoff, Dan Jurafsky, Douwe Kiela",
            year=2024,
            abstract="Direct alignment algorithms like DPO optimize a policy directly from preferences rather than learning a reward model. However, they require paired preference data. We introduce Kahneman-Tversky Optimization (KTO), which only requires whether an output is desirable or undesirable. KTO achieves parity with or exceeds DPO across scales.",
            source_url="https://arxiv.org/abs/2402.01306",
            pdf_url="https://arxiv.org/pdf/2402.01306.pdf",
            citation_count=180
        )
    ]

    with patch("app.agent.runner.discovery_service.discover_papers", return_value=sample_papers), \
         patch("app.agent.runner.pdf_service.download_pdf", return_value=None):
        await run_autonomous_agent(run_id, topic="Preference Optimization in LLMs", max_papers=2, require_approval=False)

    db = SessionLocal()
    completed_run = get_research_run(db, run_id)
    assert completed_run is not None
    assert completed_run.status == "completed", f"Expected completed, got {completed_run.status}"

    papers = get_papers_by_run(db, run_id)
    assert len(papers) == 2, f"Expected 2 papers, got {len(papers)}"

    gaps = get_gaps_by_run(db, run_id)
    assert len(gaps) >= 1, f"Expected >=1 gaps, got {len(gaps)}"

    hypotheses = get_hypotheses_by_run(db, run_id)
    assert len(hypotheses) >= 1, f"Expected >=1 hypotheses, got {len(hypotheses)}"

    logs = get_logs_by_run(db, run_id)
    assert len(logs) >= 5, f"Expected >=5 audit logs, got {len(logs)}"
    db.close()
