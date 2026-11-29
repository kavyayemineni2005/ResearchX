import React from 'react';
import {
  History,
  CheckCircle2,
  Clock,
  BookOpen,
  Target,
  Lightbulb,
  ArrowRight,
  Sparkles,
  ExternalLink
} from '../components/icons';
import { SAMPLE_RESEARCH_SESSIONS, ResearchSessionItem } from '../data/sampleData';
import { NavigationPage } from '../components/Sidebar';

interface ResearchHistoryPageProps {
  onNavigate: (page: NavigationPage) => void;
  onSelectSession?: (sessionId: string) => void;
}

export const ResearchHistoryPage: React.FC<ResearchHistoryPageProps> = ({
  onNavigate,
  onSelectSession
}) => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/40 via-[#131126] to-slate-950 border border-purple-900/30 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/50">
                SQLite Audit Storage
              </span>
              <span className="text-xs text-slate-400">Complete Execution Provenance</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-2 font-serif">
              Research Sessions & Dossiers
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Every autonomous session persists discovered papers, extracted empirical claims, synthesized research gaps, and execution audit logs in local SQLite memory.
            </p>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-center">
            <span className="px-3 py-1.5 rounded-xl bg-purple-900/30 border border-purple-700/40 text-purple-300 text-xs font-mono font-medium">
              {SAMPLE_RESEARCH_SESSIONS.length} Past Sessions
            </span>
          </div>
        </div>
      </div>

      {/* Sessions Grid */}
      <div className="space-y-4">
        {SAMPLE_RESEARCH_SESSIONS.map((session) => (
          <div
            key={session.id}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-purple-500/40 transition-all duration-200 shadow-md space-y-4"
          >
            {/* Header: Topic, Status, ID, Timestamp */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-slate-800/70">
              <div className="flex items-center space-x-2.5">
                <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {session.id}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                    session.status === 'completed'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                      : 'bg-blue-950 text-blue-400 border border-blue-800/40'
                  }`}
                >
                  {session.status}
                </span>
              </div>

              <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono">
                <Clock className="w-3.5 h-3.5" />
                <span>{session.created_at} UTC</span>
              </div>
            </div>

            {/* Topic & Executive Summary */}
            <div>
              <h3 className="text-lg font-bold text-white">
                {session.topic}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                {session.summary}
              </p>
            </div>

            {/* Metrics & Actions */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800/70">
              <div className="flex items-center space-x-4 text-xs text-slate-400">
                <div className="flex items-center space-x-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-400" />
                  <span className="font-medium text-slate-200">{session.papers_count}</span>
                  <span>papers</span>
                </div>
                <span>•</span>
                <div className="flex items-center space-x-1.5">
                  <Target className="w-4 h-4 text-purple-400" />
                  <span className="font-medium text-slate-200">{session.gaps_count}</span>
                  <span>gaps</span>
                </div>
                <span>•</span>
                <div className="flex items-center space-x-1.5">
                  <Lightbulb className="w-4 h-4 text-cyan-400" />
                  <span className="font-medium text-slate-200">{session.hypotheses_count}</span>
                  <span>hypotheses</span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onNavigate('gaps')}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 hover:text-white transition"
                >
                  View Gaps
                </button>
                <button
                  onClick={() => onNavigate('analysis')}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-purple-600/20 flex items-center space-x-1.5 transition"
                >
                  <span>Open Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
