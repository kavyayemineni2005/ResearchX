from app.services.comparison_service import comparison_service

def test_multi_paper_comparison_matrix():
    papers = [
        {
            "id": "p1",
            "title": "Direct Preference Optimization",
            "authors": "Rafael Rafailov et al.",
            "year": 2023,
            "abstract": "We introduce DPO for preference learning without reward models.",
            "citation_count": 520,
            "arxiv_id": "2305.18290"
        },
        {
            "id": "p2",
            "title": "KTO: Model Alignment as Prospect Theoretic Optimization",
            "authors": "Kawin Ethayarajh et al.",
            "year": 2024,
            "abstract": "KTO directly optimizes binary human signal using prospect theory.",
            "citation_count": 180,
            "arxiv_id": "2402.01306"
        }
    ]

    analyses_map = {
        "p1": {
            "research_problem": "Eliminating reinforcement learning complexity in LM alignment.",
            "methodology": "Implicit reward reparameterization with closed-form Bradley-Terry objective.",
            "key_findings": "Matches or exceeds PPO on Anthropic HH and TL;DR summarization.",
            "limitations": "Susceptible to unregularized length bias and out-of-domain shift.",
            "future_research": "Dynamic reference model decay."
        },
        "p2": {
            "research_problem": "Pairwise preference collection is expensive and often unavailable.",
            "methodology": "Prospect theory value function operating on unpaired binary signals.",
            "key_findings": "Achieves parity with DPO on 7B and 13B models using simple up/down votes.",
            "limitations": "Requires careful calibration of positive vs negative loss weights.",
            "future_research": "Online multi-turn evaluation."
        }
    }

    res = comparison_service.compare_papers(
        topic="Alignment without Reinforcement Learning",
        papers_data=papers,
        analyses_map=analyses_map
    )

    assert res.papers_count == 2
    assert len(res.matrix) == 2
    m1, m2 = res.matrix[0], res.matrix[1]
    assert m1.paper_title == "Direct Preference Optimization"
    assert "reparameterization" in m1.methodology.lower()
    assert m2.paper_title == "KTO: Model Alignment as Prospect Theoretic Optimization"
    assert "prospect theory" in m2.methodology.lower()
    assert len(res.synthesis_summary) > 50
