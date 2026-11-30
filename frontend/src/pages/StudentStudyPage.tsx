import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  Copy,
  Check,
  RotateCw,
  X,
  BookOpen,
  ArrowRight,
  Sliders,
  HelpCircle,
  Lightbulb,
  FileText,
  Target,
  CheckCircle2,
  AlertCircle
} from '../components/icons';
import { NavigationPage } from '../components/Sidebar';
import { UniversalSearchData } from '../types';
import { apiClient } from '../api/client';

interface StudentStudyPageProps {
  initialTopic?: string;
  onNavigate: (page: NavigationPage) => void;
}

export const StudentStudyPage: React.FC<StudentStudyPageProps> = ({
  initialTopic = '',
  onNavigate
}) => {
  const [searchInput, setSearchInput] = useState<string>(initialTopic || '');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [activeAnswer, setActiveAnswer] = useState<UniversalSearchData | null>(null);
  const [searchHistory, setSearchHistory] = useState<Array<{ query: string; answer: UniversalSearchData }>>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [apiKeyInput, setApiKeyInput] = useState<string>(() => localStorage.getItem('researchx_study_api_key') || '');
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);

  // If navigated with an initialTopic, execute universal search
  useEffect(() => {
    if (initialTopic && initialTopic.trim()) {
      setSearchInput(initialTopic);
      executeSearch(initialTopic, difficulty);
    }
  }, [initialTopic]);

  const executeSearch = async (
    queryToRun: string,
    diffLevel: 'Beginner' | 'Intermediate' | 'Advanced' = difficulty
  ) => {
    const q = queryToRun.trim();
    if (!q) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Build conversation history for follow-ups
      const historyContext = searchHistory.map((item) => ({
        query: item.query,
        answer: `${item.answer.introduction} ${item.answer.simple_explanation}`
      }));

      const result = await apiClient.universalSearch({
        query: q,
        difficulty: diffLevel,
        conversation_history: historyContext,
        api_key: apiKeyInput.trim() || undefined
      });

      setActiveAnswer(result);
      setSearchHistory((prev) => [...prev, { query: q, answer: result }]);
    } catch (err: any) {
      console.warn('Universal search error:', err);
      setErrorMessage(
        err.message || 'Unable to complete search. Please verify that the backend is running on http://127.0.0.1:8000.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(searchInput, difficulty);
  };

  const handleClear = () => {
    setSearchInput('');
    setActiveAnswer(null);
    setErrorMessage(null);
  };

  const handleCopyAnswer = () => {
    if (!activeAnswer) return;

    let text = `# ${activeAnswer.query}\n`;
    text += `*Domain: ${activeAnswer.detected_domain} | Level: ${activeAnswer.difficulty}*\n\n`;
    text += `## Introduction\n${activeAnswer.introduction}\n\n`;
    text += `## Simple Explanation\n${activeAnswer.simple_explanation}\n\n`;
    text += `## Detailed Explanation\n${activeAnswer.detailed_explanation}\n\n`;

    if (activeAnswer.code_or_formula_snippet) {
      text += `## Key Formulas / Code\n\`\`\`\n${activeAnswer.code_or_formula_snippet}\n\`\`\`\n\n`;
    }

    text += `## Real-World Examples\n`;
    activeAnswer.real_world_examples.forEach((ex, idx) => {
      text += `### ${idx + 1}. ${ex.title}\n${ex.description}\n\n`;
    });

    text += `## Important Points\n`;
    activeAnswer.important_points.forEach((pt) => {
      text += `- ${pt}\n`;
    });

    text += `\n## Conclusion\n${activeAnswer.conclusion}\n`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFollowupClick = (followupQuery: string) => {
    setSearchInput(followupQuery);
    executeSearch(followupQuery, difficulty);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKeyInput.trim()) {
      localStorage.setItem('researchx_study_api_key', apiKeyInput.trim());
      setShowApiKeyModal(false);
      if (searchInput.trim()) {
        executeSearch(searchInput, difficulty);
      }
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      {/* 1. Header & Minimal Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-xs font-mono font-semibold text-indigo-400 uppercase tracking-wider">
              Universal AI Search Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight mt-1">
            ResearchX Search
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Ask anything or explore any academic subject, technical question, or scientific concept.
          </p>
        </div>

        <div className="flex items-center space-x-2.5 self-start sm:self-center">
          <button
            onClick={() => setShowApiKeyModal(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-300 border border-slate-700/80 flex items-center space-x-1.5 transition"
            title="Configure Gemini, Groq, or OpenAI Key"
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>{apiKeyInput ? 'AI Key Active' : 'Optional Cloud AI'}</span>
          </button>

          <button
            onClick={() => onNavigate('deep-research')}
            className="px-3.5 py-2 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/60 text-xs font-semibold text-indigo-300 border border-indigo-800/60 flex items-center space-x-1.5 transition"
          >
            <span>Deep Research Suite</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Google-Style Universal Search Bar */}
      <div className="space-y-3">
        <form onSubmit={handleFormSubmit} className="relative">
          <div className="relative flex items-center rounded-2xl bg-gradient-to-r from-slate-900/90 via-indigo-950/40 to-slate-900/90 border-2 border-indigo-600/40 focus-within:border-indigo-500 shadow-2xl shadow-indigo-950/50 transition-all p-1.5">
            <div className="pl-4 pr-2 text-indigo-400">
              <Search className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>

            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Ask anything or search any topic..."
              className="w-full py-3 sm:py-3.5 bg-transparent text-sm sm:text-base text-white placeholder-slate-400 focus:outline-none"
              autoFocus
            />

            {searchInput && (
              <button
                type="button"
                onClick={handleClear}
                className="p-2 text-slate-400 hover:text-white transition"
                title="Clear Search"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="submit"
              disabled={isLoading || !searchInput.trim()}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm shadow-md transition disabled:opacity-40 flex items-center space-x-2 shrink-0 ml-1"
            >
              {isLoading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Search</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Difficulty Selector Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 text-[11px] font-mono uppercase tracking-wider">Depth Level:</span>
            <div className="flex items-center bg-slate-900/80 border border-slate-800 rounded-lg p-0.5">
              {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => {
                    setDifficulty(lvl);
                    if (searchInput.trim()) {
                      executeSearch(searchInput, lvl);
                    }
                  }}
                  className={`px-3 py-1 rounded-md text-[11px] font-medium transition ${
                    difficulty === lvl
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {activeAnswer && (
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopyAnswer}
                className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex items-center space-x-1.5 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Answer'}</span>
              </button>

              <button
                onClick={handleClear}
                className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. API Key Modal */}
      {showApiKeyModal && (
        <div className="p-5 rounded-2xl bg-indigo-950/40 border border-indigo-700/60 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-indigo-400" />
              <span>Optional Cloud AI Key (Gemini, Groq, or OpenAI)</span>
            </h4>
            <button
              onClick={() => setShowApiKeyModal(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            ResearchX includes a built-in Autonomous Knowledge Engine that answers any query with zero rate-limits. If you wish to route queries through a cloud LLM, paste your key below:
          </p>
          <form onSubmit={handleSaveApiKey} className="flex flex-col sm:flex-row gap-2">
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste Google Gemini Key (AIza...), Groq (gsk_...), or OpenAI Key (sk-...)"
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
        </div>
      )}

      {/* 4. Error State */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-800/60 flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-xs font-bold text-rose-200">Unable to Complete Search</h4>
            <p className="text-xs text-rose-300 mt-0.5">{errorMessage}</p>
          </div>
          <button
            onClick={() => executeSearch(searchInput, difficulty)}
            className="px-3 py-1 rounded-lg bg-rose-900/40 hover:bg-rose-900/60 text-xs text-rose-200 font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* 5. Loading Animation */}
      {isLoading && (
        <div className="p-12 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-4">
          <div className="relative w-12 h-12 mx-auto">
            <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
            <Sparkles className="w-5 h-5 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <h3 className="text-base font-bold text-white">Synthesizing Answer</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Deconstructing '{searchInput}' across core principles, real-world applications, and practical insights...
          </p>
        </div>
      )}

      {/* 6. Active Answer Display with All Required Sections */}
      {!isLoading && activeAnswer && (
        <div className="space-y-6 animate-fade-in">
          {/* Metadata Badge Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
                {activeAnswer.detected_domain}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-semibold bg-purple-950 text-purple-300 border border-purple-800">
                {activeAnswer.difficulty} Level
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {activeAnswer.model_name}
            </span>
          </div>

          {/* Section 1: Introduction */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3 shadow-lg">
            <div className="flex items-center space-x-2 text-indigo-400">
              <BookOpen className="w-4 h-4" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider">Introduction</h3>
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans">
              {activeAnswer.introduction}
            </p>
          </div>

          {/* Section 2: Simple Explanation */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/30 via-slate-900/70 to-purple-950/30 border border-indigo-800/40 space-y-3 shadow-lg">
            <div className="flex items-center space-x-2 text-purple-400">
              <Lightbulb className="w-4 h-4" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider">Simple Explanation (ELI5)</h3>
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans">
              {activeAnswer.simple_explanation}
            </p>
          </div>

          {/* Section 3: Detailed Explanation */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 shadow-lg">
            <div className="flex items-center space-x-2 text-indigo-400">
              <FileText className="w-4 h-4" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider">Detailed Explanation</h3>
            </div>
            <div className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line font-sans">
              {activeAnswer.detailed_explanation}
            </div>

            {/* Code / Formula / Timeline Snippet */}
            {activeAnswer.code_or_formula_snippet && (
              <div className="mt-3 p-4 rounded-xl bg-[#080b18] border border-indigo-900/50 font-mono text-xs text-indigo-200 overflow-x-auto space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold text-indigo-400 block tracking-wider">
                  Technical Pattern / Formulation:
                </span>
                <pre className="whitespace-pre-wrap">{activeAnswer.code_or_formula_snippet}</pre>
              </div>
            )}

            {/* ASCII Flow Diagram */}
            {activeAnswer.diagram_ascii && (
              <div className="mt-3 p-4 rounded-xl bg-[#060812] border border-slate-800 font-mono text-xs text-slate-300 overflow-x-auto space-y-1">
                <span className="text-[10px] font-mono uppercase font-bold text-purple-400 block tracking-wider">
                  Conceptual Architecture:
                </span>
                <pre className="whitespace-pre">{activeAnswer.diagram_ascii}</pre>
              </div>
            )}
          </div>

          {/* Section 4: Real-world Examples */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-emerald-400 px-1">
              <Target className="w-4 h-4" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider">Real-World Examples</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeAnswer.real_world_examples.map((ex, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2">
                  <h4 className="text-xs sm:text-sm font-bold text-emerald-300 font-mono">
                    {idx + 1}. {ex.title}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">{ex.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Important Points */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3 shadow-lg">
            <div className="flex items-center space-x-2 text-amber-400">
              <CheckCircle2 className="w-4 h-4" />
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider">Important Points to Remember</h3>
            </div>
            <ul className="space-y-2">
              {activeAnswer.important_points.map((pt, idx) => (
                <li key={idx} className="flex items-start space-x-2.5 text-xs sm:text-sm text-slate-300">
                  <span className="text-amber-400 font-bold shrink-0 mt-0.5">▸</span>
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Section 6: Conclusion */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2 shadow-lg">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-purple-300">Conclusion</h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
              {activeAnswer.conclusion}
            </p>
          </div>

          {/* Section 7: Verified Source Citations & References */}
          {activeAnswer.citations && activeAnswer.citations.length > 0 && (
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 shadow-lg">
              <div className="flex items-center space-x-2 text-indigo-400">
                <FileText className="w-4 h-4" />
                <h3 className="text-sm font-mono font-bold uppercase tracking-wider">
                  Verified Source Citations & References
                </h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                The unified AI answer above synthesizes verified consensus across the following authoritative reference standards and literature:
              </p>
              <div className="space-y-2 pt-1">
                {activeAnswer.citations.map((cite, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-slate-200">{cite.title}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-900">
                          {cite.source_type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{cite.relevance}</p>
                    </div>

                    {cite.url && (
                      <a
                        href={cite.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-indigo-400 hover:text-indigo-300 underline flex items-center space-x-1 shrink-0"
                      >
                        <span>Verify Source</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 8: Follow-up Questions */}
          {activeAnswer.suggested_followups && activeAnswer.suggested_followups.length > 0 && (
            <div className="p-6 rounded-2xl bg-indigo-950/20 border border-indigo-800/40 space-y-3">
              <div className="flex items-center space-x-2 text-indigo-400">
                <HelpCircle className="w-4 h-4" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider">Continue Exploring (Follow-up Questions)</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {activeAnswer.suggested_followups.map((followup, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleFollowupClick(followup)}
                    className="p-3 rounded-xl bg-slate-900/90 hover:bg-indigo-900/40 border border-slate-800 hover:border-indigo-600/50 text-left text-xs text-slate-200 hover:text-white flex items-center justify-between transition group"
                  >
                    <span className="pr-2 leading-relaxed">{followup}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7. Empty State Placeholder when no search has been performed yet */}
      {!isLoading && !activeAnswer && !errorMessage && (
        <div className="p-12 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-center space-y-4 max-w-2xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-700/50 flex items-center justify-center mx-auto text-indigo-400 shadow-lg">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white font-serif">Search Any Topic or Question</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Enter any programming concept, engineering theorem, medical pathway, historical event, or scientific formula. ResearchX will synthesize a structured explanation with examples, diagrams, and follow-up paths.
          </p>
        </div>
      )}
    </div>
  );
};
