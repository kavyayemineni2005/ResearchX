export interface ResearchInputParams {
  topic: string;
  publication_period?: string;
  max_papers?: number;
  research_area?: string;
  research_questions?: string;
}

export type ExecutionStageIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface ExecutionStageInfo {
  index: ExecutionStageIndex;
  title: string;
  description: string;
}

export const EXECUTION_STAGES: ExecutionStageInfo[] = [
  { index: 1, title: 'Searching academic papers', description: 'Querying arXiv API and Semantic Scholar for primary literature' },
  { index: 2, title: 'Collecting papers', description: 'Deduplicating entries, retrieving DOIs, and compiling metadata' },
  { index: 3, title: 'Extracting PDF content', description: 'Downloading open-access PDFs, streaming size checks, and PyMuPDF text parsing' },
  { index: 4, title: 'Analyzing individual papers', description: 'Extracting research problem, methodology, findings, limitations & future work' },
  { index: 5, title: 'Comparing research findings', description: 'Building cross-paper comparative matrix across architectures and benchmarks' },
  { index: 6, title: 'Identifying evidence-backed candidate research gaps', description: 'Synthesizing empirical conflicts and evaluation deficits grounded in citations' },
  { index: 7, title: 'Generating hypotheses', description: 'Formulating testable, falsifiable AI-generated hypotheses' },
  { index: 8, title: 'Designing experiments', description: 'Constructing formal evaluation protocols, baseline models, datasets and metrics' },
  { index: 9, title: 'Preparing final research report', description: 'Verifying provenance, compiling dossier, and generating report' }
];

export interface ResearchRun {
  id: string;
  topic: string;
  status: 'idle' | 'discovering' | 'awaiting_approval' | 'ingesting' | 'analyzing' | 'gaps' | 'hypothesizing' | 'verifying' | 'completed' | 'failed' | 'aborted';
  summary?: string;
  created_at: string;
  completed_at?: string;
  papers_count: number;
  gaps_count: number;
  hypotheses_count: number;
  is_demo?: boolean;
}

export interface Claim {
  id: string;
  paper_id: string;
  section_name: string;
  claim_text: string;
  quote_snippet?: string;
  page_number: number;
  confidence: string;
}

export interface Paper {
  id: string;
  run_id: string;
  source: string;
  arxiv_id?: string;
  doi?: string;
  s2_id?: string;
  title: string;
  authors: string;
  year?: number;
  abstract?: string;
  source_url?: string;
  pdf_url?: string;
  is_downloaded: boolean;
  is_extracted: boolean;
  is_selected: boolean;
  citation_count: number;
  claims_count?: number;
}

export interface ComparisonRow {
  paper_id?: string;
  paper_title: string;
  arxiv_id?: string;
  authors: string;
  year?: number;
  research_problem?: string;
  core_methodology: string;
  datasets_used: string;
  key_findings: string;
  limitations: string;
  future_research?: string;
}

export interface SupportingEvidence {
  paper_id: string;
  paper_title: string;
  arxiv_id?: string;
  section: string;
  quote: string;
}

export interface ResearchGap {
  id: string;
  title: string;
  description: string;
  gap_category: string;
  supporting_evidence: SupportingEvidence[];
}

export interface ExperimentDesign {
  id: string;
  hypothesis_id?: string;
  title?: string;
  methodology?: string;
  independent_variables?: string[];
  dependent_variables?: string[];
  control_group?: string;
  treatment_group?: string;
  datasets?: any;
  evaluation_metrics?: any;
  baseline_models?: string[];
  baselines?: any;
  expected_outcomes?: string;
  compute_requirements?: string;
  statistical_tests?: string[];
  potential_confounds?: string[];
}

export interface Hypothesis {
  id: string;
  run_id?: string;
  gap_id?: string;
  title?: string;
  hypothesis_statement?: string;
  statement?: string;
  rationale?: string;
  falsifiability?: string;
  suggested_validation?: string;
  novelty_score?: number;
  confidence_score?: string;
  experiments?: ExperimentDesign[];
}

export interface ExecutionLogItem {
  id?: string;
  run_id?: string;
  stage?: string;
  node_name?: string;
  message: string;
  level: any;
  created_at?: string;
  timestamp?: string;
}

export type ResearchExecutionLog = ExecutionLogItem;

export interface ResearchDossier {
  run: ResearchRun;
  papers: Paper[];
  comparisons?: ComparisonRow[];
  comparison_matrix?: any[];
  gaps: ResearchGap[];
  hypotheses: Hypothesis[];
  experiments?: ExperimentDesign[];
  logs?: ExecutionLogItem[];
  summary?: string;
  is_demo?: boolean;
}

export interface UniversalSearchParams {
  query: string;
  search_mode?: 'quick_answer' | 'deep_study';
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  conversation_history?: Array<{ query: string; answer: string }>;
  api_key?: string;
  provider?: string;
}

export interface SourceCitationData {
  title: string;
  source_type: string;
  url?: string;
  relevance: string;
}

export interface BestPdfReferenceData {
  title: string;
  authors?: string;
  year?: number;
  abstract?: string;
  source: string;
  pdf_url: string;
  source_url?: string;
}

export interface DeadlineItemData {
  id: string;
  title: string;
  date: string;
  days_left: number;
  category: string;
  organization: string;
  official_link: string;
  verified: boolean;
}

export interface UniversalSearchData {
  query: string;
  search_mode?: 'quick_answer' | 'deep_study';
  detected_domain: string;
  difficulty: string;
  ai_provider: string;
  model_name: string;
  is_live_ai: boolean;
  query_intent?: 'simple_educational' | 'programming_question' | 'general_knowledge' | 'academic_research' | 'paper_search';
  is_research_query?: boolean;
  introduction: string;
  simple_explanation: string;
  detailed_explanation: string;
  real_world_examples: Array<{ title: string; description: string }>;
  important_points: string[];
  conclusion: string;
  suggested_followups: string[];
  citations?: SourceCitationData[];
  best_pdf?: BestPdfReferenceData | null;
  code_or_formula_snippet?: string;
  diagram_ascii?: string;
}

export interface StudyPackParams {
  topic: string;
  level?: string;
  focus_mode?: string;
  api_key?: string;
  provider?: string;
}

// ==========================================
// STUDENT STUDY MODE COMPLETE SCHEMAS (A through I)
// ==========================================

export interface StudyStatus {
  ai_configured: boolean;
  active_provider: string;
  available_providers: string[];
  message: string;
}

// Section A: Topic Overview
export interface TopicOverviewData {
  introduction: string;
  definition: string;
  importance: string;
  real_world_applications: string[];
  prerequisites: string[];
}

// Section B: Simple Explanation
export interface SimpleExplanationData {
  eli5: string;
  analogy: string;
  core_concept: string;
  step_by_step_breakdown?: string[];
  technical_terms_explained?: Array<{ term: string; meaning: string }>;
}

// Section C: Detailed Study Notes
export interface DetailedStudyNoteData {
  section_title: string;
  subtopics?: string[];
  content: string;
  key_definitions: string[];
  working_principles?: string;
  advantages?: string[];
  disadvantages?: string[];
  applications?: string[];
  key_differences_or_comparisons?: string;
  formulas_or_syntax?: string;
  bullets: string[];
}

export type StudyNoteSectionData = DetailedStudyNoteData;

// Section D: Examples
export interface SolvedExampleData {
  title: string;
  problem_statement: string;
  step_by_step_solution: string[];
  code_or_formula_block?: string;
  diagram_or_flowchart_ascii?: string;
  explanation: string;
}

export interface PracticalExampleData {
  title: string;
  domain: string;
  scenario: string;
  how_it_applies: string;
}

export type RealWorldExampleData = PracticalExampleData;

// Section E: Exam Preparation
export interface ExamQuestionData {
  q_type: string;
  marks: number;
  question: string;
  model_answer: string;
  rubric: string;
  frequently_tested_aspects?: string[];
  points_to_remember?: string[];
}

export type ImportantQuestionData = {
  question: string;
  category: string;
  model_answer: string;
  key_marking_points: string[];
};

export type ShortLongQuestionData = {
  q_type: string;
  marks: number;
  question: string;
  model_answer: string;
  rubric: string;
};

// Section F: MCQ Practice
export interface MCQItemData {
  id: number;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

// Section G: Revision Material
export interface RevisionMaterialData {
  summary: string;
  quick_revision_notes: string[];
  key_definitions: string[];
  important_formulas_or_syntax: string[];
  last_minute_checklist: string[];
}

export type QuickRevisionNotesData = {
  summary_card: string;
  key_takeaways: string[];
  formula_cheat_sheet: string[];
  common_mistakes_to_avoid: string[];
};

// Section H: Practice Test
export interface PracticeTestQuestionData {
  id: number;
  difficulty: string;
  marks: number;
  question: string;
  model_answer: string;
  rubric: string;
  explanation: string;
}

export interface PracticeTestData {
  title: string;
  duration_minutes: number;
  total_marks: number;
  instructions: string[];
  questions: PracticeTestQuestionData[];
}

export type PracticeQuizData = {
  title: string;
  duration_minutes: number;
  total_marks: number;
  instructions: string[];
  questions: any[];
};

// Section I: Study Plan
export interface StudySessionData {
  session_number: number;
  day_or_period: string;
  focus_topic: string;
  goals: string[];
  practice_and_revision: string;
}

export interface StudyPlanData {
  title: string;
  total_duration_hours: number;
  suggested_timeline_days: number;
  sessions: StudySessionData[];
}

// Legacy syllabus & components
export interface SyllabusUnitData {
  unit_number: number;
  title: string;
  topics: string[];
  learning_objectives: string[];
}

export interface SyllabusData {
  title: string;
  estimated_hours: number;
  prerequisites: string[];
  units: SyllabusUnitData[];
}

export interface StepByStepExplanationData {
  title: string;
  context: string;
  steps: string[];
  pro_tip_or_takeaway?: string;
}

export interface ConceptDefinitionData {
  term: string;
  definition: string;
  importance: string;
}

export interface StudyPackData {
  topic: string;
  subject_area: string;
  subject_format?: string;
  level: string;
  focus_mode: string;
  ai_provider: string;
  model_name: string;
  is_live_ai: boolean;
  ai_configured?: boolean;
  setup_message?: string;

  // Complete Sections A through I
  topic_overview?: TopicOverviewData;
  simple_explanation: SimpleExplanationData;
  detailed_study_notes: DetailedStudyNoteData[];
  solved_examples?: SolvedExampleData[];
  practical_examples?: PracticalExampleData[];
  exam_questions?: ExamQuestionData[];
  mcqs: MCQItemData[];
  revision_material?: RevisionMaterialData;
  practice_test?: PracticeTestData;
  study_plan?: StudyPlanData;

  // Legacy fields
  syllabus: SyllabusData;
  key_concepts_and_definitions?: ConceptDefinitionData[];
  step_by_step_explanations?: StepByStepExplanationData[];
  real_world_examples: RealWorldExampleData[];
  important_questions: ImportantQuestionData[];
  short_and_long_questions: ShortLongQuestionData[];
  practice_quiz: PracticeQuizData;
  quick_revision_notes: QuickRevisionNotesData;
}
