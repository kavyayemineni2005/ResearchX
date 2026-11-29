import React from 'react';
import { Target, Quote, CheckCircle2, Bookmark } from './icons';
import { ResearchGap } from '../types';

interface GapExplorerProps {
  gaps: ResearchGap[];
}

export const GapExplorer: React.FC<GapExplorerProps> = ({ gaps }) => {
  if (gaps.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-sm">
        No research gaps discovered yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Target className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Evidence-Backed Research Gaps</h3>
        </div>
        <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-800/50 flex items-center space-x-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Grounded & Verified Citations</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gaps.map((gap) => (
          <div
            key={gap.id}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-xl p-5 shadow-lg flex flex-col justify-between space-y-4 transition relative overflow-hidden"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 bg-amber-950/80 border border-amber-800/50 px-2 py-0.5 rounded">
                  {gap.gap_category}
                </span>
                <span className="text-[10px] font-mono text-slate-500 uppercase">
                  Verified Gap
                </span>
              </div>

              <h4 className="text-sm font-bold text-slate-100 leading-snug">
                {gap.title}
              </h4>

              <p className="text-xs text-slate-300 leading-relaxed">
                {gap.description}
              </p>
            </div>

            {/* Grounding Quotes / Supporting Evidence */}
            {gap.supporting_evidence && gap.supporting_evidence.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 flex items-center space-x-1">
                  <Bookmark className="w-3 h-3 text-indigo-400" />
                  <span>Supporting Literature Evidence:</span>
                </div>
                {gap.supporting_evidence.map((ev, idx) => (
                  <div key={idx} className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-indigo-300 truncate max-w-[240px]">
                        {ev.paper_title || 'Ingested Paper'}
                      </span>
                      <span className="text-slate-500 font-mono text-[10px]">
                        [{ev.section || 'Excerpt'}]
                      </span>
                    </div>
                    <p className="text-slate-400 italic text-[11px] leading-relaxed flex items-start space-x-1">
                      <Quote className="w-3 h-3 text-slate-600 shrink-0 mt-0.5" />
                      <span>"{ev.quote}"</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
