import React, { useState } from 'react';
import {
  Brain,
  GraduationCap,
  Sparkles,
  ArrowRight,
  Search,
  BookOpen,
  CheckCircle2,
  Calendar,
  Layers,
  Target,
  Lightbulb,
  FileText,
  Clock,
  ShieldCheck
} from '../components/icons';
import { NavigationPage } from '../components/Sidebar';
import { ResearchInputParams } from '../types';

interface HomePageProps {
  onNavigate: (page: NavigationPage) => void;
  onStartResearch: (params: ResearchInputParams) => void;
  onStartStudy: (topic: string) => void;
  hasActiveSession?: boolean;
  hasCompletedSession?: boolean;
  latestRunTopic?: string;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onStartResearch,
  onStartStudy,
  hasActiveSession = false,
  hasCompletedSession = false,
  latestRunTopic
}) => {
  const [topicInput, setTopicInput] = useState('');
  const [selectedMode, setSelectedMode] = useState<'deep-research' | 'student-study'>('deep-research');

  const suggestedTopics = [
    { label: 'Data Structures', mode: 'student-study' as const },
    { label: 'Direct Preference Optimization vs RLHF', mode: 'deep-research' as const },
    { label: 'Database Management Systems (DBMS)', mode: 'student-study' as const },
    { label: 'Operating Systems: Virtual Memory & Paging', mode: 'student-study' as const }
  ];

  const handleStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const finalTopic = topicInput.trim() || (selectedMode === 'deep-research' ? 'Direct Preference Optimization vs RLHF' : 'Transformer Attention Mechanisms');

    if (selectedMode === 'deep-research') {
      onStartResearch({ topic: finalTopic });
    } else {
      onStartStudy(finalTopic);
    }
  };

  const handleApplySuggestion = (topic: string, mode: 'deep-research' | 'student-study') => {
    setTopicInput(topic);
    setSelectedMode(mode);
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-12">
      {/* Hero Welcome Header */}
      <div className="text-center max-w-3xl mx-auto pt-4 sm:pt-6 space-y-4">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-indigo-950/80 via-purple-950/80 to-slate-900 border border-indigo-700/50 text-indigo-300 text-xs font-medium shadow-lg shadow-indigo-950/40">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Next-Generation Autonomous Science & Learning</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white font-serif leading-tight">
          Your AI Research & Study Companion
        </h1>

        <p className="text-base sm:text-lg text-slate-300 font-medium">
          Research smarter. Study better. Learn faster.
        </p>

        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          Whether you are an academic researcher formulating hypotheses or a student mastering dense concepts, ResearchX provides grounded, verified intelligence without hallucinations.
        </p>
      </div>

      {/* Main Input & Mode Selector Card */}
      <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/95 via-[#0c1222]/90 to-slate-950 border border-slate-800 shadow-2xl p-6 sm:p-8 backdrop-blur-xl">
        <form onSubmit={handleStart} className="space-y-6">
          {/* Large Topic Input Area */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-2">
              Enter Your Research Question, Topic, or Subject:
            </label>
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-4 text-slate-400" />
              <textarea
                rows={3}
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="e.g. Empirical comparison of Direct Preference Optimization vs Reinforcement Learning on long-context reasoning..."
                className="w-full pl-12 pr-4 py-3.5 bg-slate-950/90 border border-slate-700/80 rounded-2xl text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition shadow-inner resize-none leading-relaxed"
              />
            </div>

            {/* Quick Topic Suggestions */}
            <div className="mt-3 flex items-center flex-wrap gap-2 text-xs">
              <span className="text-slate-400 font-medium">Trending Topics:</span>
              {suggestedTopics.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplySuggestion(item.label, item.mode)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white transition"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Two Clearly Visible Mode Cards */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 block mb-3">
              Select Autonomous Mode:
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Mode 1: Deep Research */}
              <div
                onClick={() => setSelectedMode('deep-research')}
                className={`p-6 rounded-2xl border cursor-pointer transition-all duration-200 relative overflow-hidden group ${
                  selectedMode === 'deep-research'
                    ? 'bg-gradient-to-br from-indigo-950/60 via-slate-900 to-[#0a1128] border-indigo-500 shadow-xl shadow-indigo-950/50 ring-2 ring-indigo-500/30'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-xl border ${selectedMode === 'deep-research' ? 'bg-indigo-600/20 text-indigo-400 border-indigo-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                      <Brain className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-base font-bold text-white">Deep Research</h3>
                        <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          Literature & Preprints
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">For Academics, Researchers & Engineers</p>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${selectedMode === 'deep-research' ? 'bg-indigo-600 border-indigo-400 text-white' : 'border-slate-700'}`}>
                    {selectedMode === 'deep-research' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                  </div>
                </div>

                <p className="text-xs text-slate-300 mt-4 leading-relaxed">
                  Autonomous 9-stage pipeline: queries arXiv API & Semantic Scholar, extracts 5 core facets via PyMuPDF, synthesizes grounded gaps, formulates hypotheses, and drafts formal experiment protocols.
                </p>

                <div className="mt-4 flex items-center flex-wrap gap-1.5 pt-3 border-t border-slate-800/80">
                  {['arXiv Discovery', '5-Facet Extraction', 'Comparative Matrix', 'Evidence-Backed Gaps', 'Dossier Export'].map((feat, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-950/60 text-indigo-300 border border-indigo-800/40">
                      {feat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Mode 2: Student Study */}
              <div
                onClick={() => setSelectedMode('student-study')}
                className={`p-6 rounded-2xl border cursor-pointer transition-all duration-200 relative overflow-hidden group ${
                  selectedMode === 'student-study'
                    ? 'bg-gradient-to-br from-purple-950/60 via-slate-900 to-[#120a28] border-purple-500 shadow-xl shadow-purple-950/50 ring-2 ring-purple-500/30'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-3 rounded-xl border ${selectedMode === 'student-study' ? 'bg-purple-600/20 text-purple-400 border-purple-500/40' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-base font-bold text-white">Student Study</h3>
                        <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          Concepts & Exams
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">For Students, Learners & Exam Prep</p>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${selectedMode === 'student-study' ? 'bg-purple-600 border-purple-400 text-white' : 'border-slate-700'}`}>
                    {selectedMode === 'student-study' && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                  </div>
                </div>

                <p className="text-xs text-slate-300 mt-4 leading-relaxed">
                  Transform complex topics into intuitive mental models: plain-language ELI5 breakdowns, structured study notes, high-yield exam questions with model answers, interactive MCQ quizzes, and spaced revision timelines.
                </p>

                <div className="mt-4 flex items-center flex-wrap gap-1.5 pt-3 border-t border-slate-800/80">
                  {['Simple Explanations', 'Study Notes', 'Important Questions', 'MCQ Quizzes', 'Revision Plans'].map((feat, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950/60 text-purple-300 border border-purple-800/40">
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Primary Start Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Grounded in verified scientific principles. Zero hallucinated sources.</span>
            </div>

            <button
              type="submit"
              className={`w-full sm:w-auto px-8 py-4 rounded-2xl text-white font-bold text-sm shadow-xl flex items-center justify-center space-x-2 transition-all transform active:scale-95 ${
                selectedMode === 'deep-research'
                  ? 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-600/30'
                  : 'bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-600/30'
              }`}
            >
              <span>{selectedMode === 'deep-research' ? 'Start Deep Research' : 'Start Student Study Session'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Useful Quick-Access Cards */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Quick Access Features</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => onNavigate('discover')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-indigo-500/50 cursor-pointer transition group"
          >
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 w-fit mb-3">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white group-hover:text-indigo-300 transition">Discover Papers</h4>
            <p className="text-xs text-slate-400 mt-1">Search primary literature across arXiv & Semantic Scholar with citation metrics.</p>
          </div>

          <div
            onClick={() => onNavigate('student-study')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-purple-500/50 cursor-pointer transition group"
          >
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 w-fit mb-3">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition">Interactive MCQ Quiz</h4>
            <p className="text-xs text-slate-400 mt-1">Test your mastery with instant feedback, scoring, and detailed explanations.</p>
          </div>

          <div
            onClick={() => onNavigate('gaps')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition group"
          >
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 w-fit mb-3">
              <Target className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white group-hover:text-cyan-300 transition">Research Gaps</h4>
            <p className="text-xs text-slate-400 mt-1">Explore evidence-backed candidate research gaps with paper quote citations.</p>
          </div>

          <div
            onClick={() => onNavigate('student-study')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-emerald-500/50 cursor-pointer transition group"
          >
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-fit mb-3">
              <Calendar className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition">Spaced Revision Plans</h4>
            <p className="text-xs text-slate-400 mt-1">Structured 1-day, 3-day, and 7-day checklists for exam preparation.</p>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            <span>Recent Research & Study Activity</span>
          </h3>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            View Full History →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Deep Research Item */}
          <div
            onClick={() => onNavigate(hasCompletedSession ? 'results' : 'deep-research')}
            className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-indigo-950 text-indigo-300 border border-indigo-800">
                Deep Research Dossier
              </span>
              <span className="text-xs text-emerald-400 font-mono flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Completed</span>
              </span>
            </div>
            <h4 className="text-sm font-bold text-white line-clamp-1">
              Direct Preference Optimization vs RLHF: Length-Bias & Reasoning Deficits
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2">
              Synthesized 5 peer-reviewed preprints, extracted 5 core facets, discovered length-bias gap, and designed token-normalized mitigation experiments.
            </p>
            <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/60 font-mono">
              <span>5 Papers • 3 Gaps • 2 Hypotheses</span>
              <span className="text-indigo-400 font-semibold">View Results →</span>
            </div>
          </div>

          {/* Student Study Item */}
          <div
            onClick={() => onNavigate('student-study')}
            className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-purple-950 text-purple-300 border border-purple-800">
                Student Study Pack
              </span>
              <span className="text-xs text-purple-300 font-mono flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Active Pack</span>
              </span>
            </div>
            <h4 className="text-sm font-bold text-white line-clamp-1">
              Transformer Attention & Self-Attention Mechanisms
            </h4>
            <p className="text-xs text-slate-400 line-clamp-2">
              Intuitive ELI5 explanation, search-engine query analogy, structured notes, 3 MCQs, and 1-day/3-day revision plans.
            </p>
            <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/60 font-mono">
              <span>3 Notes • 3 MCQs • 2 Revision Plans</span>
              <span className="text-purple-400 font-semibold">Open Study Pack →</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
