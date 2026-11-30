import pytest
import asyncio
from app.services.study_service import study_service
from app.services.arxiv_client import arxiv_client, calculate_paper_relevance
from app.schemas.study import UniversalSearchRequest
from app.db.session import SessionLocal
from app.db.crud import create_research_run, get_all_research_runs, update_run_status
from app.agent.runner import run_autonomous_agent

def test_scenario_a_simple_c_array_qa():
    """
    Scenario A: Simple Q&A: 'What is an array in C?'
    Expected: Short programming explanation with a C example, zero academic headings, best_pdf is None.
    """
    req = UniversalSearchRequest(query="What is an array in C?", search_mode="quick_answer")
    result = study_service.universal_search(req)

    # 1. Verify query classification
    assert result["query_intent"] == "programming_question"
    assert result["is_research_query"] is False

    # 2. Verify beginner-friendly explanation and C code snippet
    assert "array" in result["introduction"].lower()
    assert "contiguous" in result["introduction"].lower() or "fixed-size" in result["introduction"].lower()
    assert result["code_or_formula_snippet"] is not None
    assert "#include <stdio.h>" in result["code_or_formula_snippet"]
    assert "numbers[5]" in result["code_or_formula_snippet"]

    # 3. Verify zero fake or irrelevant academic PDFs
    assert result["best_pdf"] is None

def test_scenario_b_general_educational_question():
    """
    Scenario B: General educational question: 'What is machine learning?'
    Expected: Simple explanation, no unnecessary research pipeline, best_pdf is None.
    """
    req = UniversalSearchRequest(query="What is machine learning?", search_mode="quick_answer")
    result = study_service.universal_search(req)

    # 1. Verify query classification
    assert result["query_intent"] == "simple_educational"
    assert result["is_research_query"] is False

    # 2. Verify clear simple explanation
    assert len(result["simple_explanation"]) > 20
    assert "data" in result["introduction"].lower() or "model" in result["introduction"].lower()

    # 3. Verify no unnecessary academic PDF returned
    assert result["best_pdf"] is None

def test_scenario_c_research_request_classification():
    """
    Scenario C: Research request: 'Machine Learning-Based Crop Disease Detection Using Leaf Images'
    Expected: Identified as explicit academic research, searches relevant papers.
    """
    topic = "Machine Learning-Based Crop Disease Detection Using Leaf Images"
    intent_info = study_service.classify_query_intent(topic)

    assert intent_info["intent"] == "academic_research"
    assert intent_info["is_research_query"] is True

def test_scenario_d_research_history_persistence():
    """
    Scenario D: Research history:
    Perform two different research searches, verify both persist in database,
    survive retrieval with unique IDs, and preserve topic and status.
    """
    topic1 = "Autonomous Drone Swarm Trajectory Optimization"
    topic2 = "Post-Quantum Lattice-Based Key Encapsulation"

    db = SessionLocal()
    # 1. Create first research run
    run1 = create_research_run(db, topic1)
    run1_id = run1.id
    update_run_status(db, run1_id, "completed", "Run 1 successfully completed.")

    # 2. Create second research run
    run2 = create_research_run(db, topic2)
    run2_id = run2.id
    update_run_status(db, run2_id, "completed", "Run 2 successfully completed.")
    db.close()

    # 3. Retrieve history via crud
    db = SessionLocal()
    runs = get_all_research_runs(db, limit=50)
    db.close()

    run_ids = [r.id for r in runs]
    run_topics = [r.topic for r in runs]

    assert run1_id in run_ids, "Run 1 was not persisted in history"
    assert run2_id in run_ids, "Run 2 was not persisted in history"
    assert topic1 in run_topics
    assert topic2 in run_topics
    assert run1_id != run2_id

def test_scenario_e_paper_relevance_filtering():
    """
    Scenario E: Relevance:
    Verify that unrelated papers are rejected and never displayed as relevant results.
    """
    # 1. For simple query 'What is an array in C?'
    irrelevant_paper = {
        "title": "Cosmological Constraints on Primordial Black Holes in String Gas Inflation",
        "abstract": "We compute primordial perturbation bounds on mass spectra of black holes."
    }
    rel_score = calculate_paper_relevance(irrelevant_paper, "What is an array in C?")
    assert rel_score == 0.0, f"Unrelated astrophysics paper should have 0 relevance for C array query, got {rel_score}"

    # 2. For relevant query 'Crop Disease Detection'
    relevant_paper = {
        "title": "Deep Learning for In-Field Crop Disease Identification and Leaf Lesion Segmentation",
        "abstract": "We evaluate convolutional neural networks on the PlantVillage crop disease benchmark for leaf pathology."
    }
    rel_crop = calculate_paper_relevance(relevant_paper, "Crop Disease Detection")
    assert rel_crop >= 0.5, f"Relevant paper should have high relevance score, got {rel_crop}"
