import React from 'react';
import {
  Lightbulb,
  FlaskConical,
  Target,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CheckCircle2
} from '../components/icons';
import { SAMPLE_HYPOTHESES, HypothesisItem } from '../data/sampleData';
import { NavigationPage } from '../components/Sidebar';

interface HypothesisLabPageProps {
  onNavigate: (page: NavigationPage) => void;
  onSelectExperiment?: (experimentId: string) => void;
}

export const HypothesisLabPage: React.FC<HypothesisLabPageProps> = ({
  onNavigate,
  onSelectExperiment
}) => {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-[#0a1827] to-slate-950 border border-cyan-900/30 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/50">
                Falsifiable Formulations
              </span>
              <span className="text-xs text-slate-400">Popperian Scientific Method</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-2 font-serif">
              Hypothesis Formulation Lab
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Every hypothesis directly addresses an identified literature gap, pairing a mechanistic rationale with testable quantitative criteria.
            </p>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-center">
            <span className="px-3 py-1.5 rounded-xl bg-cyan-900/30 border border-cyan-700/40 text-cyan-300 text-xs font-mono font-medium">
              {SAMPLE_HYPOTHESES.length} Active Hypotheses
            </span>
          </div>
        </div>
      </div>

      {/* Hypotheses Cards Grid */}
      <div className="space-y-6">
        {SAMPLE_HYPOTHESES.map((hypo) => (
          <div
            key={hypo.id}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-cyan-500/40 transition-all duration-200 shadow-md space-y-5"
          >
            {/* Header: ID, Target Gap, Confidence */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/70">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-cyan-800/40">
                  {hypo.id.toUpperCase()}
                </span>
                <span className="text-xs text-slate-400">Addressing:</span>
                <span className="text-xs font-medium text-slate-200 bg-slate-800/60 px-2.5 py-0.5 rounded truncate max-w-xs sm:max-w-md">
                  {hypo.gap_title}
                </span>
              </div>

              <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/40">
                {hypo.confidence} Confidence
              </span>
            </div>

            {/* Hypothesis Title */}
            <h3 className="text-lg font-bold text-white">
              {hypo.title}
            </h3>

            {/* Formal Hypothesis Statement Card */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/40 to-slate-950 border border-cyan-800/40">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5 mb-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>Formal Hypothesis Statement</span>
              </span>
              <p className="text-xs sm:text-sm text-cyan-100 font-medium leading-relaxed">
                "{hypo.statement}"
              </p>
            </div>

            {/* Scientific Rationale */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Scientific Rationale & Theoretical Motivation:
              </span>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {hypo.rationale}
              </p>
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex items-center justify-between border-t border-slate-800/70">
              <div className="flex items-center space-x-2 text-xs text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Formal experimental protocol paired</span>
              </div>

              <button
                onClick={() => {
                  if (onSelectExperiment) onSelectExperiment(hypo.experiment_id);
                  onNavigate('experiments');
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-cyan-600/20 flex items-center space-x-1.5 transition active:scale-95"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Open in Experiment Designer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
