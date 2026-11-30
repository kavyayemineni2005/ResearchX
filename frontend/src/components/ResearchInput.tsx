import React, { useState } from 'react';
import { Search, Sparkles, Sliders, ShieldCheck, Play } from './icons';

interface ResearchInputProps {
  onStart: (topic: string, maxPapers: number, requireApproval: boolean) => void;
  isLoading: boolean;
}

const PRESET_TOPICS = [
  "Precision Agriculture with Multispectral UAV Remote Sensing",
  "Post-Quantum Cryptography & Lattice-Based Key Encapsulation",
  "CRISPR-Cas9 Off-Target Mutation Screening with Deep Models",
  "Sim-to-Real Policy Transfer in Autonomous Drone Navigation",
  "Zero-Knowledge Rollup Scalability in Distributed Ledgers"
];

export const ResearchInput: React.FC<ResearchInputProps> = ({ onStart, isLoading }) => {
  const [topic, setTopic] = useState('');
  const [maxPapers, setMaxPapers] = useState(4);
  const [requireApproval, setRequireApproval] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim() && !isLoading) {
      onStart(topic.trim(), maxPapers, requireApproval);
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-2 flex items-center justify-between">
            <span>Research Topic or Scientific Question</span>
            <span className="text-xs text-slate-400">Autonomous search via arXiv & Semantic Scholar</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter ANY scientific research topic across AI, Healthcare, Agriculture, Cybersecurity, Robotics..."
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-4 py-3.5 pl-11 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition"
              disabled={isLoading}
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        {/* Preset suggestions */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-400 flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Sample queries:</span>
          </span>
          {PRESET_TOPICS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setTopic(preset)}
              disabled={isLoading}
              className="text-xs bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700/50 transition truncate max-w-xs"
            >
              {preset}
            </button>
          ))}
        </div>

        {/* Configuration sliders and toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
          <div className="flex items-center justify-between bg-slate-950/60 border border-slate-800 px-4 py-2.5 rounded-xl">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-300">Max Papers to Synthesize</span>
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="range"
                min={2}
                max={8}
                value={maxPapers}
                onChange={(e) => setMaxPapers(parseInt(e.target.value))}
                disabled={isLoading}
                className="w-24 accent-indigo-500 cursor-pointer"
              />
              <span className="font-mono text-xs text-indigo-400 font-bold w-4">{maxPapers}</span>
            </div>
          </div>

          <label className="flex items-center justify-between bg-slate-950/60 border border-slate-800 px-4 py-2.5 rounded-xl cursor-pointer hover:bg-slate-900/60 transition">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="text-xs font-medium text-slate-200">Human-in-the-Loop Checkpoint</div>
                <div className="text-[10px] text-slate-400">Review discovered papers before deep PDF extraction</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={requireApproval}
              onChange={(e) => setRequireApproval(e.target.checked)}
              disabled={isLoading}
              className="w-4 h-4 text-indigo-600 rounded border-slate-700 bg-slate-900 accent-indigo-500"
            />
          </label>
        </div>

        {/* Submit button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={!topic.trim() || isLoading}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-sm flex items-center justify-center space-x-2 shadow-lg shadow-indigo-600/25 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>{isLoading ? 'Autonomous Agent Running...' : 'Launch Autonomous Research Cycle'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
