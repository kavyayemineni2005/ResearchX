import React, { useState } from 'react';
import {
  Target,
  Quote,
  ShieldCheck,
  Lightbulb,
  ArrowRight,
  Filter,
  Sparkles,
  ExternalLink
} from '../components/icons';
import { SAMPLE_RESEARCH_GAPS, ResearchGapItem } from '../data/sampleData';
import { NavigationPage } from '../components/Sidebar';

interface ResearchGapsPageProps {
  onNavigate: (page: NavigationPage) => void;
  onSelectGap?: (gapId: string) => void;
}

export const ResearchGapsPage: React.FC<ResearchGapsPageProps> = ({
  onNavigate,
  onSelectGap
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    'all',
    'Methodological Limitation',
    'Evaluation Deficit',
    'Domain Generalization'
  ];

  const filteredGaps = SAMPLE_RESEARCH_GAPS.filter((gap) => {
    return selectedCategory === 'all' || gap.category === selectedCategory;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-950/50 via-[#101026] to-slate-950 border border-purple-900/30 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/50">
                Grounded Literature Synthesis
              </span>
              <span className="text-xs text-slate-400">Zero Phantom Claims</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-2 font-serif">
              Scientific Research Gaps
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Synthesized by identifying divergent empirical outcomes, stated boundary conditions, and evaluation deficits across approved research papers.
            </p>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-center">
            <span className="px-3 py-1.5 rounded-xl bg-purple-900/30 border border-purple-700/40 text-purple-300 text-xs font-mono font-medium">
              {SAMPLE_RESEARCH_GAPS.length} Discovered Gaps
            </span>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="mt-5 flex items-center space-x-2 overflow-x-auto pb-1">
          <span className="text-xs text-slate-400 font-medium mr-1 whitespace-nowrap">Filter by Category:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Gaps List */}
      <div className="space-y-5">
        {filteredGaps.map((gap) => (
          <div
            key={gap.id}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-purple-500/40 transition-all duration-200 shadow-md space-y-4"
          >
            {/* Top Bar: Category, ID, Confidence */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {gap.id.toUpperCase()}
                </span>
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-purple-950/80 text-purple-300 border border-purple-800/40">
                  {gap.category}
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Confidence:</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/50">
                  {gap.confidence} Confidence
                </span>
              </div>
            </div>

            {/* Gap Title & Description */}
            <div>
              <h3 className="text-lg font-bold text-white leading-snug">
                {gap.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                {gap.description}
              </p>
            </div>

            {/* Supporting Paper Evidence Block */}
            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Supporting Evidence from Grounded Literature</span>
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {gap.supporting_evidence.length} Cited Sources
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {gap.supporting_evidence.map((ev, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-slate-900/90 border border-slate-800/80 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-indigo-300 truncate max-w-[200px]">
                        {ev.paper_title.split(':')[0]}
                      </span>
                      <span className="font-mono text-slate-400">arXiv:{ev.arxiv_id}</span>
                    </div>

                    <p className="text-xs text-slate-300 italic leading-snug">
                      "{ev.quote}"
                    </p>

                    <div className="text-[10px] text-slate-400 text-right">
                      Section: <span className="text-slate-300 font-medium">{ev.section}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Ready for formal hypothesis generation</span>
              </div>

              <button
                onClick={() => {
                  if (onSelectGap) onSelectGap(gap.id);
                  onNavigate('hypotheses');
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-purple-600/20 flex items-center space-x-1.5 transition active:scale-95"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Formulate Hypothesis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
