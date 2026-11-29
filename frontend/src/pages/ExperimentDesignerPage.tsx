import React, { useState } from 'react';
import {
  FlaskConical,
  Database,
  Sliders,
  BarChart3,
  CheckCircle2,
  Download,
  Check,
  Sparkles,
  ArrowRight
} from '../components/icons';
import { SAMPLE_EXPERIMENTS, ExperimentDesignItem } from '../data/sampleData';
import { NavigationPage } from '../components/Sidebar';

interface ExperimentDesignerPageProps {
  selectedExperimentId?: string;
  onNavigate: (page: NavigationPage) => void;
}

export const ExperimentDesignerPage: React.FC<ExperimentDesignerPageProps> = ({
  selectedExperimentId,
  onNavigate
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyProtocol = (exp: ExperimentDesignItem) => {
    const markdown = `# Scientific Experiment Protocol: ${exp.hypothesis_title}
## Methodology
${exp.methodology}

## Benchmark Datasets
${exp.datasets.map((d) => `- ${d}`).join('\n')}

## Baselines
${exp.baselines.map((b) => `- ${b}`).join('\n')}

## Evaluation Metrics
${exp.metrics.map((m) => `- ${m}`).join('\n')}

## Expected Outcomes
${exp.expected_outcomes}
`;
    navigator.clipboard.writeText(markdown);
    setCopiedId(exp.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#0d1e1c] to-slate-950 border border-emerald-900/30 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/50">
                Rigorous Empirical Protocols
              </span>
              <span className="text-xs text-slate-400">Verifiable Science</span>
            </div>
            <h2 className="text-2xl font-bold text-white mt-2 font-serif">
              Experiment Protocol Designer
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-3xl leading-relaxed">
              Standardized scientific protocols containing formal methodology, benchmark datasets, competitive baselines, and evaluation criteria ready for lab execution.
            </p>
          </div>

          <div className="flex items-center space-x-2 self-start md:self-center">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-900/30 border border-emerald-700/40 text-emerald-300 text-xs font-mono font-medium">
              {SAMPLE_EXPERIMENTS.length} Prepared Protocols
            </span>
          </div>
        </div>
      </div>

      {/* Experiment Protocol Cards */}
      <div className="space-y-6">
        {SAMPLE_EXPERIMENTS.map((exp) => (
          <div
            key={exp.id}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-emerald-500/40 transition-all duration-200 shadow-md space-y-5"
          >
            {/* Top Bar: Title & Export */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800/70">
              <div>
                <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider font-semibold">
                  Protocol: {exp.id.toUpperCase()}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  {exp.hypothesis_title}
                </h3>
              </div>

              <button
                onClick={() => handleCopyProtocol(exp)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium flex items-center space-x-1.5 transition self-start md:self-auto"
              >
                {copiedId === exp.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">Protocol Copied!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 text-slate-400" />
                    <span>Export Protocol (Markdown)</span>
                  </>
                )}
              </button>
            </div>

            {/* Methodology Protocol */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-400" />
                <span>Experimental Methodology & Setup:</span>
              </span>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-xl border border-slate-800/60">
                {exp.methodology}
              </p>
            </div>

            {/* Benchmark Datasets, Baselines & Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Datasets */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  <Database className="w-3.5 h-3.5" />
                  <span>Target Datasets</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {exp.datasets.map((d, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-cyan-950/70 text-cyan-200 border border-cyan-800/40 font-mono"
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              {/* Baselines */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-purple-400 uppercase tracking-wider">
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Competitive Baselines</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {exp.baselines.map((b, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-purple-950/70 text-purple-200 border border-purple-800/40 font-mono"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>

              {/* Metrics */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Evaluation Metrics</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {exp.metrics.map((m, idx) => (
                    <span
                      key={idx}
                      className="text-xs font-medium px-2.5 py-1 rounded-md bg-emerald-950/70 text-emerald-200 border border-emerald-800/40 font-mono"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Expected Outcomes Card */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/30 to-slate-950 border border-emerald-800/40 space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Statistically Verified Expected Outcomes</span>
              </span>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                {exp.expected_outcomes}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
