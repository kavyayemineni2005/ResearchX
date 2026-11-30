import React, { useState } from 'react';
import {
  Brain,
  Sparkles,
  BookOpen,
  FileText,
  Layers,
  Target,
  Lightbulb,
  FlaskConical,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Download
} from '../components/icons';
import { NavigationPage } from '../components/Sidebar';
import { ResearchInputCard } from '../components/ResearchInputCard';
import { ResearchInputParams } from '../types';
import {
  SAMPLE_PAPERS,
  SAMPLE_RESEARCH_GAPS,
  SAMPLE_HYPOTHESES,
  SAMPLE_EXPERIMENTS,
  SAMPLE_STATISTICS
} from '../data/sampleData';

interface DeepResearchPageProps {
  onNavigate: (page: NavigationPage) => void;
  onStartResearch: (params: ResearchInputParams) => void;
  onLaunchDemo?: () => void;
  hasActiveSession?: boolean;
  hasCompletedSession?: boolean;
  latestRunTopic?: string;
}

export const DeepResearchPage: React.FC<DeepResearchPageProps> = ({
  onNavigate,
  onStartResearch,
  onLaunchDemo,
  hasActiveSession = false,
  hasCompletedSession = false,
  latestRunTopic
}) => {
  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-purple-950/80 border border-indigo-800/40 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-700/60">
                <Brain className="w-4 h-4 text-indigo-400" />
                <span>Deep Autonomous Research</span>
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono uppercase bg-emerald-950/70 text-emerald-300 border border-emerald-800/40 flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Zero Hallucination Citations</span>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white font-serif tracking-tight">
              Literature Discovery, Gap Synthesis & Experiment Design
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl leading-relaxed">
              Full-cycle AI research pipeline: retrieves peer-reviewed arXiv & Semantic Scholar preprints, extracts 5 core facets via PyMuPDF, synthesizes grounded research gaps, and designs testable experiment protocols.
            </p>
          </div>

          <div className="flex items-center space-x-3 self-start lg:self-center flex-wrap gap-2">
            {onLaunchDemo && (
              <button
                onClick={onLaunchDemo}
                className="px-4 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900/60 text-purple-300 hover:text-white border border-purple-700/60 text-xs font-semibold flex items-center space-x-1.5 transition"
                title="Launch precomputed demonstration dataset"
              >
                <span>Hackathon Demo Mode</span>
              </button>
            )}
            {hasCompletedSession && (
              <button
                onClick={() => onNavigate('results')}
                className="px-4 py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/40 text-emerald-300 hover:text-white border border-emerald-500/40 text-xs font-semibold flex items-center space-x-1.5 transition"
              >
                <span>View Latest Dossier</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={() => onNavigate('student-study')}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700 flex items-center space-x-1.5 transition"
            >
              <span>Switch to Student Study</span>
            </button>
          </div>
        </div>

        {/* Active Session Notification */}
        {(hasActiveSession || hasCompletedSession) && (
          <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-indigo-800/50 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-3">
              {hasActiveSession ? (
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400 animate-ping inline-block" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
              <span className="text-xs text-slate-300 font-mono">
                {hasActiveSession ? '9-Stage Pipeline Running:' : 'Completed Dossier Available:'}{' '}
                <strong className="text-white font-sans">{latestRunTopic || 'Autonomous Research'}</strong>
              </span>
            </div>
            <button
              onClick={() => onNavigate(hasActiveSession ? 'progress' : 'results')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
            >
              <span>{hasActiveSession ? 'Open Live Console' : 'Open Dossier'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Primary 9-Stage Research Input Card */}
      <ResearchInputCard onSubmit={onStartResearch} onLaunchDemo={onLaunchDemo} />

      {/* Deep Research Feature Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>Autonomous Research Modules</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            onClick={() => onNavigate('discover')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-indigo-400 font-bold">1. Paper Discovery</span>
              <BookOpen className="w-4 h-4 text-indigo-400 group-hover:translate-x-0.5 transition" />
            </div>
            <h4 className="text-sm font-semibold text-white">arXiv & Semantic Scholar</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Deduplicated primary literature search, PDF streaming size checks, and verified citation metrics.
            </p>
          </div>

          <div
            onClick={() => onNavigate('analysis')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-cyan-400 font-bold">2. Paper Analysis</span>
              <FileText className="w-4 h-4 text-cyan-400 group-hover:translate-x-0.5 transition" />
            </div>
            <h4 className="text-sm font-semibold text-white">5-Facet Extraction</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              PyMuPDF extraction of Research Problem, Methodology, Findings, Limitations & Future Work.
            </p>
          </div>

          <div
            onClick={() => onNavigate('gaps')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-purple-400 font-bold">3. Research Gaps</span>
              <Target className="w-4 h-4 text-purple-400 group-hover:translate-x-0.5 transition" />
            </div>
            <h4 className="text-sm font-semibold text-white">Evidence-Backed Gaps</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Synthesized empirical conflicts and evaluation deficits grounded in paper citations with page quotes.
            </p>
          </div>

          <div
            onClick={() => onNavigate('hypotheses')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-amber-400 font-bold">4. Hypothesis Lab</span>
              <Lightbulb className="w-4 h-4 text-amber-400 group-hover:translate-x-0.5 transition" />
            </div>
            <h4 className="text-sm font-semibold text-white">AI-Generated Proposals</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Testable, falsifiable scientific hypotheses addressing identified research gaps with safety oversight.
            </p>
          </div>

          <div
            onClick={() => onNavigate('experiments')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-emerald-400 font-bold">5. Experiment Designer</span>
              <FlaskConical className="w-4 h-4 text-emerald-400 group-hover:translate-x-0.5 transition" />
            </div>
            <h4 className="text-sm font-semibold text-white">Evaluation Protocols</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Formal protocols: benchmark datasets, comparative baseline models, and statistical significance criteria.
            </p>
          </div>

          <div
            onClick={() => onNavigate('results')}
            className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 cursor-pointer transition space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-indigo-300 font-bold">6. Research Dossiers</span>
              <Download className="w-4 h-4 text-indigo-300 group-hover:translate-x-0.5 transition" />
            </div>
            <h4 className="text-sm font-semibold text-white">Full Report Export</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Download complete findings as academic Markdown (.md) or structured JSON (.json) for offline review.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
