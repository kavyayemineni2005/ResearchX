from app.services.paper_analysis_service import paper_analysis_service

def test_paper_analysis_facet_extraction():
    sample_title = "Self-RAG: Learning to Retrieve, Generate, and Critique through Self-Reflection"
    sample_abstract = (
        "Despite their remarkable capabilities, large language models (LLMs) often produce hallucinations. "
        "We introduce Self-RAG, a new framework that trains a single arbitrary language model to retrieve, "
        "generate, and critique text through self-reflection. Our framework improves LM accuracy and citation precision. "
        "Self-RAG achieves an improvement of 12.8% on open-domain question answering and outperforms ChatGPT. "
        "However, our approach requires auxiliary reflection tokens and incurs computational overhead during training. "
        "Future work will explore parameter-efficient pruning of reflection tokens."
    )
    sections = {
        "Introduction": "In this paper, we address the problem of factual hallucinations in LLM generations.",
        "Methodology": "We propose a dual critique mechanism with reflection tokens.",
        "Results": "Self-RAG outperforms baseline models by 14.2% on PubQA.",
        "Discussion": "However, inference latency remains higher due to periodic retrieval calls.",
        "Conclusion": "In the future, we plan to generalize self-reflection to multimodal models."
    }
    claims = [
        {"section_name": "Results", "claim_text": "Self-RAG achieves 12.8% gain over retrieval baselines."}
    ]

    analysis = paper_analysis_service.analyze_paper(
        paper_id="paper_test_1",
        title=sample_title,
        abstract=sample_abstract,
        sections=sections,
        claims=claims,
        arxiv_id="2310.11511"
    )

    # Verify all 5 required facets
    assert analysis.paper_id == "paper_test_1"
    assert len(analysis.research_problem) > 20
    assert "hallucination" in analysis.research_problem.lower() or "problem" in analysis.research_problem.lower()
    
    assert len(analysis.methodology) > 20
    assert "propose" in analysis.methodology.lower() or "framework" in analysis.methodology.lower() or "critique" in analysis.methodology.lower()
    
    assert len(analysis.key_findings) > 10
    assert "12.8%" in analysis.key_findings or "outperform" in analysis.key_findings.lower() or "gain" in analysis.key_findings.lower()
    
    assert len(analysis.limitations) > 20
    assert "latency" in analysis.limitations.lower() or "overhead" in analysis.limitations.lower() or "comput" in analysis.limitations.lower()
    
    assert len(analysis.future_research) > 20
    assert "future" in analysis.future_research.lower() or "multimodal" in analysis.future_research.lower() or "pruning" in analysis.future_research.lower()
