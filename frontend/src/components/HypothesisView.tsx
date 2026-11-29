import React from 'react';
import { Lightbulb, FlaskConical, BarChart3, Database, Layers } from './icons';
import { Hypothesis } from '../types';

interface HypothesisViewProps {
  hypotheses: Hypothesis[];
}

export const HypothesisView: React.FC<HypothesisViewProps> = ({ hypotheses }) => {
  if (hypotheses.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-sm">
        No hypotheses synthesized yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Lightbulb className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-bold text-white">Synthesized Hypotheses & Experiment Protocols</h3>
        </div>
        <span className="text-xs text-amber-300/80 font-mono bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-lg">
          [AI-GENERATED HYPOTHESIS] Clearly Demarcated
        </span>
      </div>

      <div className="space-y-6">
        {hypotheses.map((h, idx) => (
          <div
            key={h.id || idx}
            className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-6 shadow-xl space-y-5 transition"
          >
            {/* Header & Statement */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded border border-indigo-900">
                  Hypothesis #{idx + 1} • Confidence: {h.confidence_score}
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Empirically Testable
                </span>
              </div>
              <h4 className="text-base font-bold text-white leading-snug">
                {h.title}
              </h4>
              <div className="bg-indigo-950/30 border border-indigo-800/40 p-3.5 rounded-xl text-xs text-indigo-200 font-medium leading-relaxed">
                <strong>Hypothesis Statement: </strong>{h.hypothesis_statement}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed pt-1">
                <strong className="text-slate-300">Rationale: </strong>{h.rationale}
              </p>
            </div>

            {/* Experiment Protocol Box */}
            {h.experiments && h.experiments.length > 0 && (
              <div className="bg-slate-950/80 rounded-xl p-5 border border-slate-800 space-y-4">
                <div className="flex items-center space-x-2 text-xs font-bold text-emerald-400 tracking-wider uppercase font-mono border-b border-slate-800 pb-2">
                  <FlaskConical className="w-4 h-4" />
                  <span>Rigorous Experimental Design & Validation Protocol</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase text-slate-500 flex items-center space-x-1">
                      <Layers className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Methodology & Setup</span>
                    </span>
                    <p className="text-slate-200 leading-relaxed bg-slate-900/70 p-2.5 rounded-lg border border-slate-800">
                      {h.experiments[0].methodology}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase text-slate-500 flex items-center space-x-1">
                      <Database className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Benchmark Datasets</span>
                    </span>
                    <p className="text-slate-200 leading-relaxed bg-slate-900/70 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px]">
                      {h.experiments[0].datasets}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase text-slate-500 flex items-center space-x-1">
                      <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Evaluation Metrics</span>
                    </span>
                    <p className="text-slate-200 leading-relaxed bg-slate-900/70 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px]">
                      {h.experiments[0].evaluation_metrics}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase text-slate-500 flex items-center space-x-1">
                      <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Expected Empirical Outcomes</span>
                    </span>
                    <p className="text-emerald-300/90 leading-relaxed bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-900/40">
                      {h.experiments[0].expected_outcomes}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
