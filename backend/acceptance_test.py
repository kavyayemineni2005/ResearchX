import sys
sys.path.append('backend')
from app.services.study_service import study_service
from app.schemas.study import StudyGenerateRequest

test_topics = [
    ("Data Structures", "Beginner", "simple_explanation"),
    ("Indian History", "Intermediate", "exam_preparation"),
    ("Human Anatomy", "Advanced", "exam_preparation"),
    ("English Grammar", "Beginner", "simple_explanation"),
    ("Quantum Physics", "Advanced", "exam_preparation"),
    ("Photosynthesis and Cellular Respiration", "Intermediate", "simple_explanation")
]

print("=== STARTING UNIVERSAL STUDY SUITE ACCEPTANCE TESTS ===")
for topic, level, mode in test_topics:
    req = StudyGenerateRequest(topic=topic, level=level, focus_mode=mode)
    res = study_service.generate_study_pack(req)
    
    assert res['topic'] is not None, f"Topic missing in {topic}"
    assert res['subject_area'] is not None, f"Subject area missing in {topic}"
    assert res['subject_format'] is not None, f"Subject format missing in {topic}"
    assert len(res['detailed_study_notes']) >= 2, f"Notes count < 2 in {topic}"
    assert len(res['key_concepts_and_definitions']) >= 2, f"Concepts count < 2 in {topic}"
    assert len(res['step_by_step_explanations']) >= 1, f"Steps missing in {topic}"
    assert len(res['real_world_examples']) >= 1, f"Examples missing in {topic}"
    assert len(res['important_questions']) >= 1, f"Important questions missing in {topic}"
    assert len(res['short_and_long_questions']) >= 2, f"Short/long questions missing in {topic}"
    assert len(res['mcqs']) >= 3, f"MCQs < 3 in {topic}"
    assert len(res['practice_quiz']['questions']) >= 1, f"Practice quiz missing in {topic}"
    assert len(res['quick_revision_notes']['key_takeaways']) >= 3, f"Revision takeaways missing in {topic}"
    
    fmt = res['subject_format'].upper()
    area = res['subject_area']
    print(f"PASS: [{fmt}] {topic} | Discipline: {area}")

print("ALL 6 SUBJECT-ADAPTIVE ACCEPTANCE TESTS PASSED!")
