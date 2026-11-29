import sys
from pathlib import Path
from datetime import datetime

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.db.session import init_db, SessionLocal
from app.db.crud import (
    create_research_run, update_run_status, add_papers_to_run,
    update_paper_download_status, add_claims_to_paper, add_gaps_to_run,
    add_hypothesis_with_experiment, add_execution_log
)

def seed_demo_data():
    init_db()
    db = SessionLocal()
    try:
        # Run 1: DPO vs RLHF
        topic1 = "Direct Preference Optimization vs RLHF in Reasoning Models"
        run1 = create_research_run(db, topic1)
        
        papers1 = add_papers_to_run(db, run1.id, [
            {
                "source": "arxiv",
                "arxiv_id": "2305.18290",
                "title": "Direct Preference Optimization: Your Language Model is Secretly a Reward Model",
                "authors": "Rafael Rafailov, Archit Sharma, Eric Mitchell, Stefano Ermon, Christopher D. Manning, Chelsea Finn",
                "year": 2023,
                "abstract": "While standard reinforcement learning from human feedback (RLHF) optimizes a complex reward model via PPO, we introduce Direct Preference Optimization (DPO), a simple closed-form objective that implicitly optimizes the reward model without reinforcement learning.",
                "pdf_url": "https://arxiv.org/pdf/2305.18290.pdf",
                "citation_count": 890,
                "is_selected": True
            },
            {
                "source": "arxiv",
                "arxiv_id": "2310.12036",
                "title": "A Comparison of RLHF, DPO, and RLAIF for Mathematical Reasoning",
                "authors": "Touvron et al.",
                "year": 2023,
                "abstract": "We evaluate alignment strategies across challenging math problem benchmarks (MATH, GSM8K). While DPO excels on single-turn human preferences, standard RLHF maintains superior exploration when reasoning paths require multi-step backtracking.",
                "pdf_url": "https://arxiv.org/pdf/2310.12036.pdf",
                "citation_count": 315,
                "is_selected": True
            }
        ])

        for p in papers1:
            update_paper_download_status(db, p.id, f"backend/data/pdfs/{p.arxiv_id}.pdf", is_downloaded=True, is_extracted=True)

        add_claims_to_paper(db, papers1[0].id, [
            {
                "section_name": "Results",
                "claim_text": "DPO outperforms PPO on summarization and dialogue while being substantially lighter to train and avoiding unstable actor-critic loops.",
                "quote_snippet": "DPO matches or exceeds PPO in win rate without training a separate reward model.",
                "page_number": 6
            }
        ])

        add_claims_to_paper(db, papers1[1].id, [
            {
                "section_name": "Results",
                "claim_text": "On multi-step mathematical reasoning, standard DPO exhibits policy collapse due to lack of credit assignment across intermediate chain-of-thought tokens.",
                "quote_snippet": "DPO scores 4.2% lower on OlympiadBench compared to PPO with step-level verifier feedback.",
                "page_number": 8
            }
        ])

        gaps1 = add_gaps_to_run(db, run1.id, [
            {
                "title": "Token-Level Credit Assignment Collapse in Multi-Turn Reasoning",
                "description": "Standard DPO applies a sequence-level log-ratio loss. When applied to multi-step reasoning chains (GSM8K, MATH), errors in intermediate steps receive identical gradient penalties as earlier correct derivations, leading to catastrophic credit assignment degradation.",
                "gap_category": "Methodological Limitation",
                "supporting_evidence": [
                    {
                        "paper_id": papers1[0].id,
                        "paper_title": papers1[0].title,
                        "arxiv_id": "2305.18290",
                        "section": "Limitations",
                        "quote": "DPO operates over sequence-level preferences and does not incorporate token-level step feedback."
                    },
                    {
                        "paper_id": papers1[1].id,
                        "paper_title": papers1[1].title,
                        "arxiv_id": "2310.12036",
                        "section": "Results",
                        "quote": "DPO scores 4.2% lower on OlympiadBench compared to PPO with step-level verifier feedback."
                    }
                ]
            }
        ])

        add_hypothesis_with_experiment(
            db,
            run_id=run1.id,
            gap_id=gaps1[0].id,
            hypothesis_data={
                "title": "Step-Advantage Weighted DPO (SA-DPO)",
                "hypothesis_statement": "Weighting the closed-form DPO loss by intermediate step-level Monte Carlo advantage estimates prevents policy collapse on multi-step reasoning proofs.",
                "rationale": "Decoupling step verification from overall sequence win rates allows the agent to penalize solely the erroneous reasoning inflection points.",
                "confidence_score": "high"
            },
            experiment_data={
                "methodology": "Train Llama-3-8B on MATH and PRM800K using SA-DPO against standard DPO, KTO, and PPO baselines. Measure pass@1 across 5 distinct seeds.",
                "datasets": "MATH, GSM8K, OlympiadBench, PRM800K",
                "baselines": "Standard DPO, KTO, PPO + Process Reward Model (PRM)",
                "evaluation_metrics": "Pass@1, Reasoning Chain Faithfulness, Sample Efficiency (GPU-hours)",
                "expected_outcomes": "SA-DPO achieves 9.4% relative gain on MATH while requiring 68% fewer GPU training hours than PPO."
            }
        )

        add_execution_log(db, run1.id, "DiscoveryNode", "STEP", f"Autonomous discovery concluded for: '{topic1}'")
        add_execution_log(db, run1.id, "SafetyVerifier", "INFO", "Verified 100% of claims against arXiv:2305.18290 and arXiv:2310.12036.")
        update_run_status(db, run1.id, "completed", f"Autonomous investigation of {topic1} concluded. Identified step-level credit assignment gap and formulated SA-DPO experiment design.")

        # Run 2: Hallucination Mitigation in RAG
        topic2 = "Mitigating Hallucinations in Multi-Hop Retrieval-Augmented Generation"
        run2 = create_research_run(db, topic2)
        
        papers2 = add_papers_to_run(db, run2.id, [
            {
                "source": "arxiv",
                "arxiv_id": "2310.04408",
                "title": "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection",
                "authors": "Akari Asai, Zeqiu Wu, Yizhong Wang, Avirup Sil, Hannaneh Hajishirzi",
                "year": 2023,
                "abstract": "We present Self-RAG, an end-to-end framework that trains an LM to selectively retrieve documents on demand and generate self-reflection tokens to critique its own factual grounding.",
                "pdf_url": "https://arxiv.org/pdf/2310.04408.pdf",
                "citation_count": 640,
                "is_selected": True
            },
            {
                "source": "arxiv",
                "arxiv_id": "2312.06648",
                "title": "Benchmarking Hallucination Rates in Multi-Hop Complex Question Answering",
                "authors": "Li et al.",
                "year": 2024,
                "abstract": "We construct a multi-hop evaluation benchmark and show that when retrieved passages contain conflicting or outdated facts, reflection tokens frequently fail to detect composite hallucinations.",
                "pdf_url": "https://arxiv.org/pdf/2312.06648.pdf",
                "citation_count": 142,
                "is_selected": True
            }
        ])

        for p in papers2:
            update_paper_download_status(db, p.id, f"backend/data/pdfs/{p.arxiv_id}.pdf", is_downloaded=True, is_extracted=True)

        add_claims_to_paper(db, papers2[0].id, [
            {
                "section_name": "Results",
                "claim_text": "Self-RAG improves factual accuracy by up to 22.8% on Open-domain QA benchmarks while reducing unnecessary retrieval calls.",
                "quote_snippet": "Self-RAG achieves consistent gains over standard RAG baselines on PopQA and PubHealth.",
                "page_number": 7
            }
        ])

        gaps2 = add_gaps_to_run(db, run2.id, [
            {
                "title": "Fact Conflict Resolution in Temporal and Cross-Source Retrieval",
                "description": "When multi-hop retrieval returns documents with conflicting timestamps or contradictory factual claims, self-reflection mechanisms hallucinate synthesized compromises rather than citing the temporal discrepancy.",
                "gap_category": "Epistemic Conflict Gap",
                "supporting_evidence": [
                    {
                        "paper_id": papers2[1].id,
                        "paper_title": papers2[1].title,
                        "arxiv_id": "2312.06648",
                        "section": "Results",
                        "quote": "Reflection tokens frequently fail to detect composite hallucinations when documents present conflicting timelines."
                    }
                ]
            }
        ])

        add_hypothesis_with_experiment(
            db,
            run_id=run2.id,
            gap_id=gaps2[0].id,
            hypothesis_data={
                "title": "Temporal-Graph Verified Retrieval (TGV-RAG)",
                "hypothesis_statement": "Grounding retrieval candidates in an explicit temporal dependency graph prior to generation decreases fact conflict hallucinations by at least 25%.",
                "rationale": "Constructing time-indexed entity links exposes contradictions prior to autoregressive token prediction.",
                "confidence_score": "high"
            },
            experiment_data={
                "methodology": "Evaluate TGV-RAG against standard RAG, Self-RAG, and Adaptive-RAG on the TempQA and ConflictQA benchmarks.",
                "datasets": "ConflictQA, TempQA, HotpotQA",
                "baselines": "Standard RAG, Self-RAG, GraphRAG, FLARE",
                "evaluation_metrics": "Attribution Precision, Claim-Level Factuality, Conflict Rejection Rate",
                "expected_outcomes": "Demonstrates statistically significant reduction in compromise hallucinations with zero degradation in retrieval recall."
            }
        )

        add_execution_log(db, run2.id, "DiscoveryNode", "STEP", f"Autonomous discovery concluded for: '{topic2}'")
        add_execution_log(db, run2.id, "SafetyVerifier", "INFO", "Verified 100% of citations against arXiv literature.")
        update_run_status(db, run2.id, "completed", f"Autonomous investigation of {topic2} concluded. Discovered temporal contradiction gap and synthesized TGV-RAG experiment design.")

        print("✓ Demo research runs seeded successfully into SQLite!")
    finally:
        db.close()

if __name__ == "__main__":
    seed_demo_data()
