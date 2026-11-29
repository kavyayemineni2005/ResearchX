from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_study_status_endpoint():
    res = client.get("/api/study/status")
    assert res.status_code == 200
    data = res.json()
    assert "ai_configured" in data
    assert "active_provider" in data
    assert "available_providers" in data

def test_study_generate_data_structures():
    payload = {
        "topic": "Data Structures",
        "level": "Beginner",
        "focus_mode": "simple_explanation"
    }
    res = client.post("/api/study/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["topic"] == "Data Structures"
    assert "simple_explanation" in data
    assert "syllabus" in data
    assert "detailed_study_notes" in data
    assert len(data["detailed_study_notes"]) >= 2
    assert "important_questions" in data
    assert len(data["important_questions"]) >= 1
    assert "short_and_long_questions" in data
    assert "mcqs" in data
    assert len(data["mcqs"]) >= 3
    assert "practice_quiz" in data
    assert "quick_revision_notes" in data

def test_study_generate_universal_any_topic():
    # ResearchX universal study generator dynamically handles any arbitrary academic topic
    # without hardcoded lists and provides transparent provider status
    payload = {
        "topic": "Quantum Chromodynamics in Heavy Ion Collisions",
        "level": "Advanced",
        "focus_mode": "exam_preparation"
    }
    res = client.post("/api/study/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["topic"] == "Quantum Chromodynamics In Heavy Ion Collisions"
    assert data["subject_format"] in ["physics", "general"]
    assert data["ai_configured"] is False
    assert "setup_message" in data
    assert len(data["detailed_study_notes"]) >= 2
    assert len(data["mcqs"]) >= 3
    assert len(data["key_concepts_and_definitions"]) >= 1
    assert len(data["step_by_step_explanations"]) >= 1

def test_study_generate_empty_topic_error():
    payload = {
        "topic": "   ",
        "level": "Beginner"
    }
    res = client.post("/api/study/generate", json=payload)
    assert res.status_code == 400
