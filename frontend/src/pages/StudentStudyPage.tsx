import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  BookOpen,
  HelpCircle,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  Clock,
  RotateCw,
  Copy,
  Check,
  FileText,
  Target,
  Lightbulb,
  AlertCircle,
  ShieldCheck,
  Sliders
} from '../components/icons';
import { NavigationPage } from '../components/Sidebar';
import { StudyPackData, StudyStatus } from '../types';
import { apiClient } from '../api/client';

interface StudentStudyPageProps {
  initialTopic?: string;
  onNavigate: (page: NavigationPage) => void;
}

type StudyTab =
  | 'notes'
  | 'overview'
  | 'concepts'
  | 'steps'
  | 'syllabus'
  | 'examples'
  | 'questions'
  | 'short_long'
  | 'mcq'
  | 'practice'
  | 'revision';

export const StudentStudyPage: React.FC<StudentStudyPageProps> = ({
  initialTopic = 'Data Structures',
  onNavigate
}) => {
  const [topicInput, setTopicInput] = useState(initialTopic || 'Data Structures');
  const [academicLevel, setAcademicLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [focusMode, setFocusMode] = useState<'simple_explanation' | 'exam_preparation'>('simple_explanation');
  const [activeTab, setActiveTab] = useState<StudyTab>('notes');

  // Backend / AI Status & Data
  const [studyPack, setStudyPack] = useState<StudyPackData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isNoProviderError, setIsNoProviderError] = useState<boolean>(false);
  const [apiKeyInput, setApiKeyInput] = useState<string>(() => localStorage.getItem('researchx_study_api_key') || '');
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);

  // Interactive Quiz & UI State
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showAnswerExplanations, setShowAnswerExplanations] = useState<Record<number, boolean>>({});
  const [expandedQuestions, setExpandedQuestions] = useState<Record<number, boolean>>({ 0: true });
  const [expandedShortLong, setExpandedShortLong] = useState<Record<number, boolean>>({ 0: true });
  const [copiedNotes, setCopiedNotes] = useState<boolean>(false);

  // Automatically fetch study pack on initial mount
  useEffect(() => {
    const topic = initialTopic || 'Data Structures';
    setTopicInput(topic);
    handleGenerate(topic, academicLevel, focusMode);
  }, [initialTopic]);

  const handleGenerate = async (
    targetTopic?: string,
    targetLevel?: 'Beginner' | 'Intermediate' | 'Advanced',
    targetMode?: 'simple_explanation' | 'exam_preparation'
  ) => {
    const topicToFetch = (targetTopic ?? topicInput).trim();
    if (!topicToFetch) return;

    const levelToFetch = targetLevel ?? academicLevel;
    const modeToFetch = targetMode ?? focusMode;

    setIsLoading(true);
    setErrorMessage(null);
    setIsNoProviderError(false);

    try {
      const data = await apiClient.generateStudyPack({
        topic: topicToFetch,
        level: levelToFetch,
        focus_mode: modeToFetch,
        api_key: apiKeyInput.trim() || undefined
      });

      setStudyPack(data);
      setSelectedAnswers({});
      setShowAnswerExplanations({});
    } catch (err: any) {
      console.warn('Study pack generation failed:', err);
      if (err.errorCode === 'NO_AI_PROVIDER') {
        setIsNoProviderError(true);
        setErrorMessage(err.message || 'No AI provider configured for custom generation.');
      } else {
        setErrorMessage(err.message || 'Unable to connect to ResearchX backend service.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleGenerate();
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKeyInput.trim()) {
      localStorage.setItem('researchx_study_api_key', apiKeyInput.trim());
      setShowApiKeyModal(false);
      handleGenerate();
    }
  };

  const handleSelectAnswer = (qId: number, optionIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    setShowAnswerExplanations((prev) => ({ ...prev, [qId]: true }));
  };

  const handleCopyNotes = () => {
    if (!studyPack) return;
    const text = studyPack.detailed_study_notes
      .map(
        (sec) =>
          `### ${sec.section_title}\n\n${sec.content}\n\n**Key Definitions:**\n${sec.key_definitions.map((d) => `• ${d}`).join('\n')}\n\n${sec.formulas_or_syntax ? `**Formulas/Syntax:**\n${sec.formulas_or_syntax}\n\n` : ''}**Key Takeaways:**\n${sec.bullets.map((b) => `• ${b}`).join('\n')}`
      )
      .join('\n\n---\n\n');
    navigator.clipboard.writeText(text);
    setCopiedNotes(true);
    setTimeout(() => setCopiedNotes(false), 2000);
  };

  const calculateScore = () => {
    if (!studyPack || !studyPack.mcqs) return { score: 0, total: 0 };
    let correct = 0;
    studyPack.mcqs.forEach((mcq) => {
      if (selectedAnswers[mcq.id] === mcq.correct_index) correct++;
    });
    return { score: correct, total: studyPack.mcqs.length };
  };

  const { score, total } = calculateScore();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Header & Configuration Strip */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-purple-950/70 via-slate-900 to-indigo-950/80 border border-purple-800/40 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div>
            <div className="flex items-center space-x-2.5 mb-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-950/80 text-purple-300 border border-purple-700/60">
                <GraduationCap className="w-4 h-4 text-purple-400" />
                <span>Student Study Companion</span>
              </span>

              {studyPack && (
                <>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold border flex items-center space-x-1 ${
                      studyPack.is_live_ai
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60'
                        : 'bg-indigo-950/80 text-indigo-300 border-indigo-700/60'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>
                      {studyPack.is_live_ai
                        ? `Live AI: ${studyPack.model_name}`
                        : `Adaptive Academic Engine: ${studyPack.subject_area}`}
                    </span>
                  </span>

                  {studyPack.subject_format && (
                    <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold border bg-slate-900 text-purple-300 border-purple-800/60 uppercase">
                      Domain: {studyPack.subject_format}
                    </span>
                  )}
                </>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">
              Master Any Subject, Topic & Exam Curriculum
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Generate intuitive concept breakdowns, structured syllabi, deep study notes, high-yield exam questions, interactive MCQs with instant feedback, and timed practice tests.
            </p>
          </div>

          <div className="flex items-center space-x-3 self-start lg:self-center">
            <button
              onClick={() => setShowApiKeyModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700 flex items-center space-x-1.5 transition"
              title="Configure Gemini or OpenAI Key for Any Prompt"
            >
              <Sliders className="w-3.5 h-3.5 text-purple-400" />
              <span>{apiKeyInput ? 'AI Key Configured' : 'Configure AI Key'}</span>
            </button>

            <button
              onClick={() => onNavigate('deep-research')}
              className="px-4 py-2 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 text-xs font-semibold text-indigo-300 border border-indigo-700/50 flex items-center space-x-1.5 transition"
            >
              <span>Deep Research Suite</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2. Interactive Topic Input Form & Filters */}
        <form onSubmit={handleFormSubmit} className="mt-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <BookOpen className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="Enter any subject or topic (e.g. Data Structures, DBMS, Operating Systems, Mathematics, Machine Learning...)"
                className="w-full pl-10 pr-4 py-3 bg-slate-950/90 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition shadow-inner"
                required
              />
            </div>

            {/* Academic Level Selector (Beginner, Intermediate, Advanced) */}
            <div className="flex items-center space-x-1 bg-slate-950 border border-slate-700/80 rounded-xl p-1">
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setAcademicLevel(lvl);
                    handleGenerate(topicInput, lvl, focusMode);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    academicLevel === lvl
                      ? 'bg-purple-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {/* Focus Mode Selector (Simple Explanation vs Exam Preparation) */}
            <div className="flex items-center space-x-1 bg-slate-950 border border-slate-700/80 rounded-xl p-1">
              <button
                type="button"
                onClick={() => {
                  setFocusMode('simple_explanation');
                  handleGenerate(topicInput, academicLevel, 'simple_explanation');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  focusMode === 'simple_explanation'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Simple Explanation
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusMode('exam_preparation');
                  handleGenerate(topicInput, academicLevel, 'exam_preparation');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  focusMode === 'exam_preparation'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Exam Prep
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading || !topicInput.trim()}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-purple-600/30 flex items-center justify-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Start Generation</span>
                </>
              )}
            </button>
          </div>

          {/* Quick Topic Chips */}
          <div className="flex items-center flex-wrap gap-2 text-xs">
            <span className="text-slate-400 font-medium">Quick Topics:</span>
            {[
              'Data Structures',
              'Database Management Systems (DBMS)',
              'Operating Systems & Concurrency',
              'Linear Algebra & Matrices',
              'Machine Learning Foundations'
            ].map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setTopicInput(preset);
                  handleGenerate(preset, academicLevel, focusMode);
                }}
                className={`px-2.5 py-1 rounded-lg border text-xs transition ${
                  topicInput.toLowerCase() === preset.toLowerCase()
                    ? 'bg-purple-900/50 border-purple-500 text-white'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </form>
      </div>

      {/* 3. API Key Configuration Modal / Drawer */}
      {showApiKeyModal && (
        <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-700/60 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <h4 className="text-sm font-bold text-white">AI Provider Configuration</h4>
            </div>
            <button
              onClick={() => setShowApiKeyModal(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              ✕ Close
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            ResearchX supports live dynamic generation for ANY academic subject or custom student question via <strong>Google Gemini (free tier)</strong> or <strong>OpenAI</strong>.
          </p>
          <form onSubmit={handleSaveApiKey} className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste Google Gemini Key (AIza...) or OpenAI Key (sk-...)"
              className="flex-1 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition"
            >
              Save Key & Run
            </button>
            {apiKeyInput && (
              <button
                type="button"
                onClick={() => {
                  setApiKeyInput('');
                  localStorage.removeItem('researchx_study_api_key');
                }}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-semibold transition"
              >
                Clear Key
              </button>
            )}
          </form>
          <div className="text-[11px] text-slate-400 flex items-center space-x-1">
            <span>Free Google Gemini API key available at:</span>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noreferrer"
              className="text-indigo-400 underline hover:text-indigo-300"
            >
              https://aistudio.google.com/app/apikey
            </a>
          </div>
        </div>
      )}

      {/* 4. AI Provider Setup / Error State Banner */}
      {isNoProviderError && (
        <div className="p-6 rounded-2xl bg-amber-950/40 border border-amber-700/70 space-y-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5 flex-1">
              <h4 className="text-sm font-bold text-amber-200 uppercase tracking-wide">
                AI Provider Setup Required for Custom Topic: "{topicInput}"
              </h4>
              <p className="text-xs text-amber-300/90 leading-relaxed">
                {errorMessage}
              </p>
              <p className="text-xs text-slate-300 pt-1 leading-relaxed">
                ResearchX requires an active LLM provider (Google Gemini or OpenAI) to generate custom study guides for novel topics. You can paste your API key below to unlock live AI synthesis, or test the verified educational reference pack for <strong>Data Structures (Beginner)</strong>.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setShowApiKeyModal(true)}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs shadow-md transition"
                >
                  Configure Free Gemini Key
                </button>
                <button
                  onClick={() => {
                    setTopicInput('Data Structures');
                    setAcademicLevel('Beginner');
                    handleGenerate('Data Structures', 'Beginner', focusMode);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold transition"
                >
                  Test with Verified "Data Structures" Curriculum
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. General Error State Banner */}
      {errorMessage && !isNoProviderError && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-bold text-rose-200">Unable to Complete Generation</h4>
            <p className="text-xs text-rose-300 mt-0.5">{errorMessage}</p>
          </div>
          <button
            onClick={() => handleGenerate()}
            className="px-3 py-1 rounded-lg bg-rose-900/40 hover:bg-rose-900/60 text-xs text-rose-200 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* 6. Loading State */}
      {isLoading && (
        <div className="p-12 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto" />
          <h3 className="text-base font-bold text-white">Synthesizing Educational Study Pack</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Formulating intuitive explanations, topic-wise syllabus, detailed notes, exam questions, MCQs, and practice quiz for "{topicInput}" ({academicLevel} level)...
          </p>
        </div>
      )}

      {/* 7. Generated Study Pack Display */}
      {!isLoading && studyPack && (
        <div className="space-y-6">
          {/* Navigation Tabs for All 9 Required Sections */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 border-b border-slate-800">
            {[
              { key: 'notes', label: 'Detailed Study Notes', icon: <FileText className="w-4 h-4" /> },
              { key: 'overview', label: 'Simple Explanation & Analogies', icon: <Lightbulb className="w-4 h-4" /> },
              { key: 'concepts', label: `Key Concepts & Definitions (${studyPack.key_concepts_and_definitions?.length || 0})`, icon: <BookOpen className="w-4 h-4" /> },
              { key: 'steps', label: 'Step-by-Step Explanations', icon: <Sliders className="w-4 h-4" /> },
              { key: 'syllabus', label: 'Topic Syllabus', icon: <BookOpen className="w-4 h-4" /> },
              { key: 'examples', label: 'Real-World Examples', icon: <Target className="w-4 h-4" /> },
              { key: 'questions', label: `Important Questions (${studyPack.important_questions.length})`, icon: <HelpCircle className="w-4 h-4" /> },
              { key: 'short_long', label: `Short & Long Questions (${studyPack.short_and_long_questions.length})`, icon: <CheckCircle2 className="w-4 h-4" /> },
              { key: 'mcq', label: `MCQ Quiz (${studyPack.mcqs.length})`, icon: <CheckCircle2 className="w-4 h-4" /> },
              { key: 'practice', label: 'Practice Quiz & Test', icon: <Clock className="w-4 h-4" /> },
              { key: 'revision', label: 'Quick Revision Notes', icon: <Calendar className="w-4 h-4" /> }
            ].map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as StudyTab)}
                  className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: DETAILED STUDY NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-purple-400" />
                    <span>Detailed Study Notes: {studyPack.topic}</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Comprehensive conceptual foundations, definitions, formulas, and operational procedures ({studyPack.level} level)
                  </p>
                </div>
                <button
                  onClick={handleCopyNotes}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center space-x-1.5 transition"
                >
                  {copiedNotes ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedNotes ? 'Copied to Clipboard' : 'Copy All Notes'}</span>
                </button>
              </div>

              <div className="space-y-4">
                {studyPack.detailed_study_notes.map((sec, idx) => (
                  <div key={idx} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                    <h4 className="text-base font-bold text-indigo-300 font-mono">{sec.section_title}</h4>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{sec.content}</p>

                    {/* Key Definitions */}
                    {sec.key_definitions && sec.key_definitions.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                        <span className="text-[10px] font-mono uppercase font-bold text-purple-400 block tracking-wider">
                          Key Definitions:
                        </span>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {sec.key_definitions.map((def, dIdx) => (
                            <li key={dIdx} className="flex items-start space-x-1.5">
                              <span className="text-purple-400 font-bold">•</span>
                              <span>{def}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Formulas or Syntax Code Block */}
                    {sec.formulas_or_syntax && (
                      <div className="p-3.5 rounded-xl bg-[#090d1a] border border-indigo-900/40 font-mono text-xs text-indigo-200 space-y-1">
                        <span className="text-[10px] uppercase font-bold text-indigo-400 block tracking-wider">
                          Mathematical Formulation / Complexity / Syntax:
                        </span>
                        <pre className="whitespace-pre-wrap leading-relaxed">{sec.formulas_or_syntax}</pre>
                      </div>
                    )}

                    {/* Bullets */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                        Essential Takeaways:
                      </span>
                      <ul className="space-y-1.5">
                        {sec.bullets.map((bullet, bIdx) => (
                          <li key={bIdx} className="flex items-start space-x-2 text-xs text-slate-300 leading-relaxed">
                            <span className="text-indigo-400 font-bold shrink-0 mt-0.5">▸</span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: SIMPLE EXPLANATION & ANALOGIES */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-purple-950 text-purple-300 border border-purple-800">
                  Intuitive Conceptual Breakdown
                </span>
                <h3 className="text-xl font-bold text-white font-serif">{studyPack.topic}</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {studyPack.simple_explanation.core_concept}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900/80 to-slate-950 border border-slate-800 space-y-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-indigo-950 text-indigo-300 border border-indigo-800">
                    ELI5 (Explain Like I'm 5)
                  </span>
                  <h4 className="text-sm font-bold text-white">Plain-Language Explanation:</h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {studyPack.simple_explanation.eli5}
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900/80 to-slate-950 border border-slate-800 space-y-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-purple-950 text-purple-300 border border-purple-800">
                    Real-World Analogy
                  </span>
                  <h4 className="text-sm font-bold text-white">Everyday Mental Model:</h4>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {studyPack.simple_explanation.analogy}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB: KEY CONCEPTS & DEFINITIONS */}
          {activeTab === 'concepts' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <BookOpen className="w-4 h-4 text-purple-400" />
                  <span>Important Concepts & Definitions: {studyPack.topic}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Core terminology, formal academic definitions, and examination relevance scoring
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(studyPack.key_concepts_and_definitions || []).map((concept, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-purple-300 bg-purple-950/70 px-2.5 py-0.5 rounded border border-purple-800/60">
                        {concept.term}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {concept.definition}
                    </p>
                    <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] text-indigo-300 space-y-0.5">
                      <span className="text-[10px] font-mono uppercase text-indigo-400 font-bold block">
                        Exam Importance & Practical Role:
                      </span>
                      <span>{concept.importance}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: STEP-BY-STEP EXPLANATIONS */}
          {activeTab === 'steps' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  <span>Step-by-Step Explanations & Analytical Procedures</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Rigorous operational protocols, procedural breakdowns, and best practice heuristics
                </p>
              </div>

              <div className="space-y-4">
                {(studyPack.step_by_step_explanations || []).map((stepItem, idx) => (
                  <div key={idx} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                    <h4 className="text-base font-bold text-white">{stepItem.title}</h4>
                    <p className="text-xs text-slate-300">{stepItem.context}</p>

                    <div className="space-y-2 pt-2">
                      {stepItem.steps.map((st, sIdx) => (
                        <div key={sIdx} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start space-x-3 text-xs text-slate-200">
                          <span className="w-6 h-6 rounded-full bg-indigo-950 border border-indigo-700/60 text-indigo-300 font-mono font-bold flex items-center justify-center shrink-0 text-[11px]">
                            {sIdx + 1}
                          </span>
                          <span className="leading-relaxed mt-0.5">{st}</span>
                        </div>
                      ))}
                    </div>

                    {stepItem.pro_tip_or_takeaway && (
                      <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-800/50 flex items-start space-x-2 text-xs text-purple-200">
                        <Lightbulb className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-purple-300 font-mono text-[11px] uppercase block">
                            Examiner Pro-Tip / Key Heuristic:
                          </strong>
                          <span>{stepItem.pro_tip_or_takeaway}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TOPIC-WISE SYLLABUS */}
          {activeTab === 'syllabus' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
                  <h3 className="text-base font-bold text-white">{studyPack.syllabus.title}</h3>
                  <div className="flex items-center space-x-3 text-xs font-mono text-purple-300">
                    <span>Estimated Study Time: {studyPack.syllabus.estimated_hours} Hours</span>
                  </div>
                </div>

                {studyPack.syllabus.prerequisites && studyPack.syllabus.prerequisites.length > 0 && (
                  <div className="text-xs text-slate-400">
                    <strong className="text-slate-300">Prerequisites:</strong>{' '}
                    {studyPack.syllabus.prerequisites.join(', ')}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {studyPack.syllabus.units.map((unit) => (
                  <div key={unit.unit_number} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-indigo-950 text-indigo-300 border border-indigo-800">
                        Unit {unit.unit_number}
                      </span>
                      <h4 className="text-sm font-bold text-white">{unit.title}</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                        <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                          Topics Covered:
                        </span>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {unit.topics.map((t, idx) => (
                            <li key={idx} className="flex items-center space-x-1.5">
                              <span className="text-indigo-400">•</span>
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                        <span className="text-[10px] font-mono uppercase font-bold text-emerald-400 block">
                          Learning Objectives:
                        </span>
                        <ul className="space-y-1 text-xs text-slate-300">
                          {unit.learning_objectives.map((obj, idx) => (
                            <li key={idx} className="flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>{obj}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: REAL-WORLD EXAMPLES */}
          {activeTab === 'examples' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Target className="w-4 h-4 text-purple-400" />
                  <span>Real-World Engineering & Industrial Applications</span>
                </h3>
                <p className="text-xs text-slate-400">How {studyPack.topic} solves practical challenges in production systems</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {studyPack.real_world_examples.map((ex, idx) => (
                  <div key={idx} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                        {ex.domain}
                      </span>
                      <h4 className="text-sm font-bold text-white">{ex.title}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">{ex.scenario}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-emerald-300/90 leading-relaxed">
                      <strong className="text-emerald-400 block font-mono text-[10px] uppercase mb-0.5">
                        How it applies:
                      </strong>
                      {ex.how_it_applies}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: IMPORTANT EXAM QUESTIONS */}
          {activeTab === 'questions' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <HelpCircle className="w-4 h-4 text-purple-400" />
                  <span>Important Conceptual & Analytical Examination Questions</span>
                </h3>
                <p className="text-xs text-slate-400">Frequently asked questions in university exams and technical viva</p>
              </div>

              <div className="space-y-4">
                {studyPack.important_questions.map((q, idx) => {
                  const isExpanded = Boolean(expandedQuestions[idx]);
                  return (
                    <div key={idx} className="rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden">
                      <div
                        onClick={() => setExpandedQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                        className="p-5 flex items-start justify-between cursor-pointer hover:bg-slate-800/40 transition gap-4"
                      >
                        <div className="space-y-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-indigo-950 text-indigo-300 border border-indigo-800">
                            {q.category}
                          </span>
                          <h4 className="text-sm font-semibold text-white mt-1">
                            Q{idx + 1}: {q.question}
                          </h4>
                        </div>
                        <span className="text-slate-400 text-xs shrink-0 font-mono">
                          {isExpanded ? '▲ Hide Answer' : '▼ Model Answer'}
                        </span>
                      </div>

                      {isExpanded && (
                        <div className="p-5 pt-0 border-t border-slate-800/60 bg-slate-950/40 space-y-4">
                          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                            <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                              Model Solution:
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                              {q.model_answer}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">
                              Essential Marking Points:
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {q.key_marking_points.map((pt, pIdx) => (
                                <div key={pIdx} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-300 flex items-center space-x-2">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                  <span>{pt}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 6: SHORT & LONG ANSWER QUESTIONS */}
          {activeTab === 'short_long' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-400" />
                  <span>Short-Answer (2-3 Marks) & Long-Answer (5-10 Marks) Questions</span>
                </h3>
                <p className="text-xs text-slate-400">Formal examination question bank with mark distribution and rubrics</p>
              </div>

              <div className="space-y-4">
                {studyPack.short_and_long_questions.map((sl, idx) => {
                  const isExpanded = Boolean(expandedShortLong[idx]);
                  return (
                    <div key={idx} className="rounded-2xl bg-slate-900/70 border border-slate-800 overflow-hidden">
                      <div
                        onClick={() => setExpandedShortLong((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                        className="p-5 flex items-start justify-between cursor-pointer hover:bg-slate-800/40 transition gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-purple-950 text-purple-300 border border-purple-800 font-bold">
                              {sl.q_type}
                            </span>
                            <span className="text-xs font-mono text-slate-400">[{sl.marks} Marks]</span>
                          </div>
                          <h4 className="text-sm font-semibold text-white mt-1">
                            {sl.question}
                          </h4>
                        </div>
                        <span className="text-slate-400 text-xs shrink-0 font-mono">
                          {isExpanded ? '▲ Hide Solution' : '▼ View Solution'}
                        </span>
                      </div>

                      {isExpanded && (
                        <div className="p-5 pt-0 border-t border-slate-800/60 bg-slate-950/40 space-y-3">
                          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                            <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                              Model Answer:
                            </span>
                            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{sl.model_answer}</p>
                          </div>
                          <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-900/50 text-xs text-indigo-200">
                            <strong className="text-indigo-400 font-mono text-[10px] uppercase block mb-0.5">
                              Marking Scheme / Rubric:
                            </strong>
                            {sl.rubric}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 7: MCQ QUIZ WITH INSTANT FEEDBACK */}
          {activeTab === 'mcq' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Multiple-Choice Knowledge Check</span>
                  </h3>
                  <p className="text-xs text-slate-400">Click any option for instant evaluation and detailed explanations</p>
                </div>
                <div className="text-xs font-mono bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-slate-200">
                  Live Score: <strong className="text-emerald-400">{score}</strong> / {total}
                </div>
              </div>

              <div className="space-y-6">
                {studyPack.mcqs.map((mcq, idx) => {
                  const selectedOpt = selectedAnswers[mcq.id];
                  const isAnswered = selectedOpt !== undefined;
                  const isCorrect = selectedOpt === mcq.correct_index;

                  return (
                    <div key={mcq.id} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-xs font-mono font-bold text-purple-300">
                          Question {idx + 1} of {studyPack.mcqs.length}
                        </span>
                        {isAnswered && (
                          <span
                            className={`text-[11px] font-mono px-2 py-0.5 rounded font-bold ${
                              isCorrect
                                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                : 'bg-rose-950 text-rose-300 border border-rose-800'
                            }`}
                          >
                            {isCorrect ? 'Correct ✓' : 'Incorrect ✗'}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-semibold text-white leading-relaxed">
                        {mcq.question}
                      </h4>

                      <div className="space-y-2">
                        {mcq.options.map((opt, optIdx) => {
                          const isOptionSelected = selectedOpt === optIdx;
                          let btnStyle = 'bg-slate-950/80 border-slate-800 text-slate-300 hover:bg-slate-800/80';

                          if (isAnswered) {
                            if (optIdx === mcq.correct_index) {
                              btnStyle = 'bg-emerald-950/40 border-emerald-700 text-emerald-200 font-semibold';
                            } else if (isOptionSelected) {
                              btnStyle = 'bg-rose-950/40 border-rose-700 text-rose-200';
                            } else {
                              btnStyle = 'bg-slate-950/40 border-slate-800/50 text-slate-500 opacity-60';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectAnswer(mcq.id, optIdx)}
                              className={`w-full p-3 rounded-xl border text-left text-xs transition flex items-center justify-between ${btnStyle}`}
                            >
                              <div className="flex items-center space-x-3">
                                <span className="w-5 h-5 rounded-full border border-slate-700 flex items-center justify-center text-[10px] font-mono text-slate-400 shrink-0">
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span>{opt}</span>
                              </div>
                              {isAnswered && optIdx === mcq.correct_index && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {showAnswerExplanations[mcq.id] && (
                        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 text-xs space-y-1">
                          <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                            Explanation:
                          </span>
                          <p className="text-slate-300 leading-relaxed font-sans">{mcq.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 8: PRACTICE QUIZ & TEST */}
          {activeTab === 'practice' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                      Formal Assessment
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">{studyPack.practice_quiz.title}</h3>
                  </div>
                  <div className="flex items-center space-x-3 text-xs font-mono text-slate-300">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{studyPack.practice_quiz.duration_minutes} Mins</span>
                    </span>
                    <span>•</span>
                    <span>Total Marks: {studyPack.practice_quiz.total_marks}</span>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-400">
                  <span className="font-semibold text-slate-300">Instructions:</span>
                  <ul className="list-disc list-inside space-y-0.5">
                    {studyPack.practice_quiz.instructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                {studyPack.practice_quiz.questions.map((testQ) => (
                  <div key={testQ.id} className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-indigo-300">
                        Problem {testQ.id}
                      </span>
                      <span className="text-xs font-mono bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                        {testQ.marks} Marks
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
                      {testQ.question}
                    </p>
                    <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs space-y-2">
                      <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-wider">
                        Model Solution & Derivation:
                      </span>
                      <p className="text-slate-300 leading-relaxed font-sans whitespace-pre-line">{testQ.model_answer}</p>
                      <div className="pt-2 border-t border-slate-800/60 text-indigo-300">
                        <strong className="text-[10px] font-mono uppercase text-indigo-400 block mb-0.5">
                          Grading Rubric Criteria:
                        </strong>
                        {testQ.rubric}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: QUICK REVISION NOTES */}
          {activeTab === 'revision' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-purple-950 text-purple-300 border border-purple-800 font-bold">
                  T-24h Executive Summary
                </span>
                <h3 className="text-base font-bold text-white">Condensed Cheat Sheet & Key Formulas</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {studyPack.quick_revision_notes.summary_card}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <h4 className="text-sm font-bold text-indigo-300 font-mono">High-Yield Takeaways:</h4>
                  <ul className="space-y-2">
                    {studyPack.quick_revision_notes.key_takeaways.map((takeaway, idx) => (
                      <li key={idx} className="flex items-start space-x-2 text-xs text-slate-300 leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span>{takeaway}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
                  <h4 className="text-sm font-bold text-purple-300 font-mono">Formula Cheat Sheet:</h4>
                  <div className="space-y-2">
                    {studyPack.quick_revision_notes.formula_cheat_sheet.map((formula, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-slate-950 font-mono text-xs text-purple-200 border border-slate-800">
                        {formula}
                      </div>
                    ))}
                  </div>
                </div>

                {studyPack.quick_revision_notes.common_mistakes_to_avoid && studyPack.quick_revision_notes.common_mistakes_to_avoid.length > 0 && (
                  <div className="md:col-span-2 p-6 rounded-2xl bg-rose-950/20 border border-rose-900/40 space-y-3">
                    <h4 className="text-sm font-bold text-rose-300 font-mono flex items-center space-x-2">
                      <AlertCircle className="w-4 h-4 text-rose-400" />
                      <span>Common Exam Pitfalls & Misconceptions to Avoid:</span>
                    </h4>
                    <ul className="space-y-2">
                      {studyPack.quick_revision_notes.common_mistakes_to_avoid.map((mistake, idx) => (
                        <li key={idx} className="flex items-start space-x-2 text-xs text-rose-200/90 leading-relaxed">
                          <span className="text-rose-400 font-bold">✗</span>
                          <span>{mistake}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
