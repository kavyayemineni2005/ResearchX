import React from 'react';
import { Sparkles, Terminal, BookOpen, AlertOctagon } from './icons';
import { NavigationPage } from './Sidebar';

interface HeaderProps {
  activePage: NavigationPage;
  onOpenMobileSidebar?: () => void;
  onNewSession?: () => void;
}

const PAGE_TITLES: Record<NavigationPage, { title: string; subtitle: string }> = {
  home: {
    title: 'ResearchX — AI Research & Study Companion',
    subtitle: 'Research smarter. Study better. Learn faster.'
  },
  'deep-research': {
    title: 'Deep Research Suite',
    subtitle: 'Autonomous literature discovery, 5-facet paper extraction & experiment design'
  },
  'student-study': {
    title: 'Student Study Companion',
    subtitle: 'Intuitive explanations, structured notes, exam questions, MCQs & revision plans'
  },
  dashboard: {
    title: 'Research Intelligence Dashboard',
    subtitle: 'Autonomous literature discovery, 5-facet paper extraction & gap synthesis'
  },
  progress: {
    title: 'Autonomous Research Execution',
    subtitle: '9-stage automated literature pipeline, PDF extraction & safety verification'
  },
  results: {
    title: 'Research Dossier & Results',
    subtitle: 'Verified literature, 5-facet extractions, comparative matrix & AI hypotheses'
  },
  discover: {
    title: 'Discover Academic Papers',
    subtitle: 'Direct arXiv API & Semantic Scholar integration with citation counts'
  },
  analysis: {
    title: '5-Facet Paper Analysis',
    subtitle: 'Deep breakdown: problem, methodology, findings, limitations & future work'
  },
  gaps: {
    title: 'Scientific Research Gaps',
    subtitle: 'Cross-paper evaluation deficits & empirical limitations backed by paper evidence'
  },
  hypotheses: {
    title: 'Hypothesis Formulation Lab',
    subtitle: 'Testable, falsifiable scientific hypotheses addressing identified research gaps'
  },
  experiments: {
    title: 'Experiment Protocol Designer',
    subtitle: 'Formal evaluation methodology, benchmark datasets, baselines & expected outcomes'
  },
  history: {
    title: 'Autonomous Research History',
    subtitle: 'Historical research runs, status logs, audit provenance & compiled dossiers'
  },
  settings: {
    title: 'System & Agent Settings',
    subtitle: 'Model routing, API keys configuration, extraction limits & citation format'
  }
};

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onOpenMobileSidebar,
  onNewSession
}) => {
  const pageInfo = PAGE_TITLES[activePage] || PAGE_TITLES.dashboard;

  return (
    <header className="border-b border-slate-800/80 bg-[#0a0f1d]/90 backdrop-blur-md sticky top-0 z-30 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left: Mobile Toggle + Page Title */}
        <div className="flex items-center space-x-4">
          {onOpenMobileSidebar && (
            <button
              onClick={onOpenMobileSidebar}
              className="lg:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}
          <div>
            <div className="flex items-center space-x-2.5">
              <h1 className="text-xl font-bold tracking-tight text-white">
                {pageInfo.title}
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mr-1.5 animate-pulse"></span>
                Demo Mode
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{pageInfo.subtitle}</p>
          </div>
        </div>

        {/* Right: Actions & Demo Badge */}
        <div className="flex items-center space-x-3">
          <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">Provenance:</span>
            <span className="text-emerald-400 font-medium">100% Verified Citations</span>
          </div>

          {onNewSession && (
            <button
              onClick={onNewSession}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/25 transition-all duration-200 active:scale-95"
            >
              <span>+ New Session</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
