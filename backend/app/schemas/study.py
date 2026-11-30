from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

# ==========================================
# UNIVERSAL SEARCH SCHEMAS (Google-style AI Search)
# ==========================================

class UniversalSearchRequest(BaseModel):
    query: str
    search_mode: str = Field(default="quick_answer", description="quick_answer or deep_study")
    difficulty: str = Field(default="Beginner", description="Beginner, Intermediate, or Advanced")
    conversation_history: Optional[List[Dict[str, str]]] = Field(default=[], description="List of previous {query, answer}")
    api_key: Optional[str] = Field(default=None, description="Optional user-provided Gemini, Groq, or OpenAI API key")
    provider: Optional[str] = Field(default="auto", description="gemini, groq, openai, or auto")

class SourceCitation(BaseModel):
    title: str
    source_type: str  # "Academic Peer-Reviewed", "Standard Specification", "Educational Reference", "Documentation"
    url: Optional[str] = None
    relevance: str

class BestPdfReference(BaseModel):
    title: str
    authors: Optional[str] = None
    year: Optional[int] = None
    abstract: Optional[str] = None
    source: str  # e.g., "arXiv", "Semantic Scholar"
    pdf_url: str
    source_url: Optional[str] = None

class DeadlineItem(BaseModel):
    id: str
    title: str
    date: str
    days_left: int
    category: str  # "Hackathons", "Internships & Jobs", "Research Papers", "Academic Exams", "Scholarships & Competitions"
    organization: str
    official_link: str
    verified: bool = True

class UniversalSearchResponse(BaseModel):
    query: str
    search_mode: str = Field(default="quick_answer", description="quick_answer or deep_study")
    detected_domain: str
    difficulty: str
    ai_provider: str
    model_name: str
    is_live_ai: bool
    query_intent: Optional[str] = Field(default="simple_educational", description="simple_educational, programming_question, general_knowledge, or academic_research")
    is_research_query: Optional[bool] = Field(default=False, description="True if query is an explicit academic research request")
    
    # Required Sections
    introduction: str
    simple_explanation: str
    detailed_explanation: str
    real_world_examples: List[Dict[str, str]]
    important_points: List[str]
    conclusion: str
    suggested_followups: List[str]
    citations: List[SourceCitation] = Field(default=[], description="Source citations and reference links for verification")
    best_pdf: Optional[BestPdfReference] = Field(default=None, description="ONE best and most relevant academic PDF document when available")
    code_or_formula_snippet: Optional[str] = None
    diagram_ascii: Optional[str] = None

# ==========================================
# STUDY COMPANION SCHEMAS (Pack Generation)
# ==========================================

class StudyGenerateRequest(BaseModel):
    topic: str
    level: str = Field(default="Beginner", description="Beginner, Intermediate, or Advanced")
    focus_mode: str = Field(default="simple_explanation", description="simple_explanation or exam_preparation")
    api_key: Optional[str] = Field(default=None, description="Optional user-provided Gemini, Groq, or OpenAI API key")
    provider: Optional[str] = Field(default="auto", description="gemini, groq, openai, or auto")

class StudyStatusResponse(BaseModel):
    ai_configured: bool
    active_provider: str
    available_providers: List[str]
    message: str

# Section A: Topic Overview
class TopicOverview(BaseModel):
    introduction: str
    definition: str
    importance: str
    real_world_applications: List[str]
    prerequisites: List[str]

# Section B: Simple Explanation
class SimpleExplanation(BaseModel):
    eli5: str
    analogy: str
    core_concept: str
    step_by_step_breakdown: List[str]
    technical_terms_explained: List[Dict[str, str]]

# Section C: Detailed Study Notes
class DetailedStudyNote(BaseModel):
    section_title: str
    subtopics: List[str]
    content: str
    key_definitions: List[str]
    working_principles: str
    advantages: List[str]
    disadvantages: List[str]
    applications: List[str]
    key_differences_or_comparisons: Optional[str] = None
    formulas_or_syntax: Optional[str] = None
    bullets: List[str]

# Section D: Examples
class SolvedExample(BaseModel):
    title: str
    problem_statement: str
    step_by_step_solution: List[str]
    code_or_formula_block: Optional[str] = None
    diagram_or_flowchart_ascii: Optional[str] = None
    explanation: str

class PracticalExample(BaseModel):
    title: str
    domain: str
    scenario: str
    how_it_applies: str

# Section E: Exam Preparation
class ExamQuestion(BaseModel):
    q_type: str  # "Short Answer (2-3 Marks)" or "Long Answer (5-10 Marks)"
    marks: int
    question: str
    model_answer: str
    rubric: str
    frequently_tested_aspects: List[str]
    points_to_remember: List[str]

# Section F: MCQ Practice
class MCQItem(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_index: int
    explanation: str

# Section G: Revision Material
class RevisionMaterial(BaseModel):
    summary: str
    quick_revision_notes: List[str]
    key_definitions: List[str]
    important_formulas_or_syntax: List[str]
    last_minute_checklist: List[str]

# Section H: Practice Test
class PracticeTestQuestion(BaseModel):
    id: int
    difficulty: str  # "Easy", "Medium", "Hard"
    marks: int
    question: str
    model_answer: str
    rubric: str
    explanation: str

class PracticeTest(BaseModel):
    title: str
    duration_minutes: int
    total_marks: int
    instructions: List[str]
    questions: List[PracticeTestQuestion]

# Section I: Study Plan
class StudySession(BaseModel):
    session_number: int
    day_or_period: str
    focus_topic: str
    goals: List[str]
    practice_and_revision: str

class StudyPlan(BaseModel):
    title: str
    total_duration_hours: int
    suggested_timeline_days: int
    sessions: List[StudySession]

# Legacy Compatibility Objects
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

class StepByStepExplanation(BaseModel):
    title: str
    context: str
    steps: List[str]
    pro_tip_or_takeaway: Optional[str] = None

class ConceptDefinition(BaseModel):
    term: str
    definition: str
    importance: str

# Comprehensive Study Pack Response
class StudyPackResponse(BaseModel):
    topic: str
    subject_area: str
    subject_format: str
    level: str
    focus_mode: str
    ai_provider: str
    model_name: str
    is_live_ai: bool
    ai_configured: bool
    setup_message: Optional[str] = None
    
    # 9 User-Required Deliverables (A through I)
    topic_overview: TopicOverview
    simple_explanation: SimpleExplanation
    detailed_study_notes: List[DetailedStudyNote]
    solved_examples: List[SolvedExample]
    practical_examples: List[PracticalExample]
    exam_questions: List[ExamQuestion]
    mcqs: List[MCQItem]
    revision_material: RevisionMaterial
    practice_test: PracticeTest
    study_plan: StudyPlan

    # Backward Compatibility fields
    syllabus: Syllabus
    key_concepts_and_definitions: List[ConceptDefinition]
    step_by_step_explanations: List[StepByStepExplanation]
    real_world_examples: List[PracticalExample]
    important_questions: List[Dict[str, Any]]
    short_and_long_questions: List[Dict[str, Any]]
    practice_quiz: Dict[str, Any]
    quick_revision_notes: Dict[str, Any]
