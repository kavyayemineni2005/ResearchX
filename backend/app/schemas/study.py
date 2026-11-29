from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class StudyGenerateRequest(BaseModel):
    topic: str
    level: str = Field(default="Beginner", description="Beginner, Intermediate, or Advanced")
    focus_mode: str = Field(default="simple_explanation", description="simple_explanation or exam_preparation")
    api_key: Optional[str] = Field(default=None, description="Optional user-provided Gemini or OpenAI API key")
    provider: Optional[str] = Field(default="auto", description="gemini, openai, or auto")

class StudyStatusResponse(BaseModel):
    ai_configured: bool
    active_provider: str
    available_providers: List[str]
    message: str

class SimpleExplanation(BaseModel):
    eli5: str
    analogy: str
    core_concept: str

class SyllabusUnit(BaseModel):
    unit_number: int
    title: str
    topics: List[str]
    learning_objectives: List[str]

class Syllabus(BaseModel):
    title: str
    estimated_hours: int
    prerequisites: List[str]
    units: List[SyllabusUnit]

class StudyNoteSection(BaseModel):
    section_title: str
    content: str
    key_definitions: List[str]
    formulas_or_syntax: Optional[str] = None
    bullets: List[str]

class RealWorldExample(BaseModel):
    title: str
    domain: str
    scenario: str
    how_it_applies: str

class ImportantQuestion(BaseModel):
    question: str
    category: str
    model_answer: str
    key_marking_points: List[str]

class ShortLongQuestion(BaseModel):
    q_type: str
    marks: int
    question: str
    model_answer: str
    rubric: str

class MCQItem(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_index: int
    explanation: str

class PracticeQuiz(BaseModel):
    title: str
    duration_minutes: int
    total_marks: int
    instructions: List[str]
    questions: List[Dict[str, Any]]

class QuickRevisionNotes(BaseModel):
    summary_card: str
    key_takeaways: List[str]
    formula_cheat_sheet: List[str]
    common_mistakes_to_avoid: List[str]

class StepByStepExplanation(BaseModel):
    title: str
    context: str
    steps: List[str]
    pro_tip_or_takeaway: Optional[str] = None

class ConceptDefinition(BaseModel):
    term: str
    definition: str
    importance: str

class StudyPackResponse(BaseModel):
    topic: str
    subject_area: str
    subject_format: str  # "programming" | "history" | "anatomy" | "physics" | "grammar" | "mathematics" | "business" | "general"
    level: str
    focus_mode: str
    ai_provider: str
    model_name: str
    is_live_ai: bool
    ai_configured: bool
    setup_message: Optional[str] = None
    simple_explanation: SimpleExplanation
    syllabus: Syllabus
    detailed_study_notes: List[StudyNoteSection]
    key_concepts_and_definitions: List[ConceptDefinition]
    step_by_step_explanations: List[StepByStepExplanation]
    real_world_examples: List[RealWorldExample]
    important_questions: List[ImportantQuestion]
    short_and_long_questions: List[ShortLongQuestion]
    mcqs: List[MCQItem]
    practice_quiz: PracticeQuiz
    quick_revision_notes: QuickRevisionNotes

