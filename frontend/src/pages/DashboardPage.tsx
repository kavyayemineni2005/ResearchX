import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  BookOpen,
  Target,
  Lightbulb,
  FlaskConical,
  ArrowRight,
  ExternalLink,
  History,
  ShieldCheck,
  CheckCircle2
} from '../components/icons';
import { apiClient } from '../api/client';
import { ResearchRun } from '../types';
import {
  SAMPLE_STATISTICS,
  SAMPLE_PAPERS,
  SAMPLE_RESEARCH_SESSIONS,
  SamplePaper
} from '../data/sampleData';
import { NavigationPage } from '../components/Sidebar';
import { ResearchInputCard } from '../components/ResearchInputCard';
import { ResearchInputParams } from '../types';

interface DashboardPageProps {
  onNavigate: (page: NavigationPage) => void;
  onSearchTopic: (query: string) => void;
  onSelectPaper: (paperId: string) => void;
  onStartResearch?: (params: ResearchInputParams) => void;
  onLaunchDemo?: () => void;
  onSelectSession?: (sessionId: string) => void;
  hasActiveSession?: boolean;
  hasCompletedSession?: boolean;
  latestRunTopic?: string;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onNavigate,
  onSearchTopic,
  onSelectPaper,
  onStartResearch,
  onLaunchDemo,
  onSelectSession,
  hasActiveSession = false,
  hasCompletedSession = false,
  latestRunTopic
}) => {
  const [topicQuery, setTopicQuery] = useState('');
  const [recentSessions, setRecentSessions] = useState<ResearchRun[]>([]);

  useEffect(() => {
    apiClient.fetchRuns()
      .then((runs: ResearchRun[]) => {
        if (runs && runs.length > 0) {
          setRecentSessions(runs.slice(0, 4));
        }
      })
      .catch((e: any) => console.warn('Could not load recent runs on dashboard:', e));
  }, []);

  const handleInputSubmit = (params: ResearchInputParams) => {
    if (onStartResearch) {
      onStartResearch(params);
    } else {
      onSearchTopic(params.topic);
      onNavigate('discover');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Hackathon Demo Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950/70 via-purple-950/50 to-slate-900 border border-indigo-800/40 p-4 sm:p-5 shadow-lg">
        <div className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-semibold text-white">Agentware Hackathon Track 3: Research & Study</span>
                <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Demo Showcase
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Demonstrating autonomous paper discovery, 5-facet extraction, grounded gap discovery, and testable experiment formulation.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 self-end sm:self-center">
            <span className="inline-flex items-center text-xs text-emerald-400 font-medium bg-emerald-950/50 px-3 py-1 rounded-full border border-emerald-800/50">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Verified Citations Mode
            </span>
          </div>
        </div>
      </div>

      {/* Active or Completed Session Quick Bar */}
      {(hasActiveSession || hasCompletedSession) && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-700/50 flex items-center justify-between flex-wrap gap-3 shadow-lg">
          <div className="flex items-center space-x-3">
            {hasActiveSession ? (
              <span className="w-3 h-3 rounded-full bg-indigo-400 animate-ping inline-block" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            )}
            <div>
              <span className="text-xs font-mono uppercase text-indigo-300 font-bold tracking-wider">
                {hasActiveSession ? 'Autonomous Pipeline in Progress' : 'Research Dossier Ready'}
              </span>
              <p className="text-xs text-white font-medium line-clamp-1">
                {latestRunTopic || 'Autonomous Research Session'}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate(hasActiveSession ? 'progress' : 'results')}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white flex items-center space-x-1.5 transition shadow"
          >
            <span>{hasActiveSession ? 'View Live Pipeline' : 'Open Dossier'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Primary User Input Component: ResearchInputCard with all 5 fields */}
      <ResearchInputCard onSubmit={handleInputSubmit} onLaunchDemo={onLaunchDemo} />


      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Papers Analyzed</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-bold text-white font-mono">
              {SAMPLE_STATISTICS.total_papers_analyzed}
            </span>
            <span className="text-xs text-emerald-400 font-medium">+14 this week</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Direct arXiv & S2 extraction</p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Gaps Identified</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-bold text-white font-mono">
              {SAMPLE_STATISTICS.research_gaps_identified}
            </span>
            <span className="text-xs text-purple-400 font-medium">100% cited</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Zero phantom citations</p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Hypotheses</span>
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Lightbulb className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-bold text-white font-mono">
              {SAMPLE_STATISTICS.hypotheses_formulated}
            </span>
            <span className="text-xs text-cyan-400 font-medium">Testable</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Falsifiable formulations</p>
        </div>

        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm hover:border-slate-700 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Experiments</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <FlaskConical className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-bold text-white font-mono">
              {SAMPLE_STATISTICS.experiments_designed}
            </span>
            <span className="text-xs text-emerald-400 font-medium">Protocols ready</span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">Benchmarks & baselines</p>
        </div>
      </div>

      {/* Main Content Grid: Recent Sessions & Discovered Papers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Discovered Research Papers */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-semibold text-white">Recently Discovered Papers</h3>
              <span className="text-xs font-mono text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded">
                Verified
              </span>
            </div>
            <button
              onClick={() => onNavigate('discover')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {SAMPLE_PAPERS.slice(0, 3).map((paper) => (
              <div
                key={paper.id}
                className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-indigo-500/40 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-700/40">
                        {paper.source === 'arxiv' ? `arXiv:${paper.arxiv_id}` : 'Semantic Scholar'}
                      </span>
                      <span className="text-xs text-slate-400">{paper.year}</span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs text-amber-400 font-medium">
                        {paper.citation_count.toLocaleString()} citations
                      </span>
                    </div>

                    <h4 className="text-base font-semibold text-white mt-2 group-hover:text-indigo-300 transition leading-snug">
                      {paper.title}
                    </h4>

                    <p className="text-xs text-slate-400 mt-1 font-medium line-clamp-1">
                      {paper.authors}
                    </p>

                    <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                      {paper.abstract}
                    </p>

                    <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-800/60">
                      <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                        {paper.tags.slice(0, 3).map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800/60 text-slate-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center space-x-2">
                        <a
                          href={paper.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                          title="Open Primary Source"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => {
                            onSelectPaper(paper.id);
                            onNavigate('analysis');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold flex items-center space-x-1.5 transition"
                        >
                          <span>5-Facet Analysis</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Recent Research Sessions */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <History className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Recent Sessions</h3>
            </div>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-purple-400 hover:text-purple-300 flex items-center space-x-1"
            >
              <span>History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {(recentSessions.length > 0 ? recentSessions : SAMPLE_RESEARCH_SESSIONS).map((session) => (
              <div
                key={session.id}
                onClick={() => onSelectSession ? onSelectSession(session.id) : onNavigate('history')}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-purple-500/40 cursor-pointer transition"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400">{session.id.length > 12 ? `${session.id.substring(0, 8)}...` : session.id}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                      session.status === 'completed'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                        : 'bg-blue-950 text-blue-400 border border-blue-800/40'
                    }`}
                  >
                    {session.status}
                  </span>
                </div>

                <h5 className="text-sm font-semibold text-white mt-1.5 line-clamp-1 hover:text-purple-300 transition">
                  {session.topic}
                </h5>

                <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {session.summary || `Autonomous research session for '${session.topic}'.`}
                </p>

                <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center space-x-2">
                    <span>{session.papers_count || 0} papers</span>
                    <span>•</span>
                    <span className="text-purple-400">{session.gaps_count || 0} gaps</span>
                  </div>
                  <span className="text-slate-400">
                    {session.created_at ? new Date(session.created_at).toLocaleDateString() : 'Recent'}
                  </span>
                </div>
              </div>
            ))}

            {/* Quick Actions Card */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-900/40">
              <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-300">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Next Recommended Steps</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Explore synthesized gaps or formulate testable hypotheses grounded in your approved papers.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => onNavigate('gaps')}
                  className="px-2.5 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-xs font-medium text-slate-200 text-center transition"
                >
                  Explore Gaps →
                </button>
                <button
                  onClick={() => onNavigate('hypotheses')}
                  className="px-2.5 py-2 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/40 border border-indigo-500/30 text-xs font-medium text-indigo-200 text-center transition"
                >
                  Hypothesis Lab →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
