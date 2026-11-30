import React, { useState } from 'react';
import { Sparkles, ArrowRight, Search, Sliders, BookOpen, HelpCircle } from './icons';
import { ResearchInputParams } from '../types';

interface ResearchInputCardProps {
  onSubmit: (params: ResearchInputParams) => void;
  onLaunchDemo?: () => void;
  isLoading?: boolean;
}

export const ResearchInputCard: React.FC<ResearchInputCardProps> = ({
  onSubmit,
  onLaunchDemo,
  isLoading = false
}) => {
  const [topic, setTopic] = useState('');
  const [publicationPeriod, setPublicationPeriod] = useState('Last 3 Years (2023-2026)');
  const [maxPapers, setMaxPapers] = useState(5);
  const [researchArea, setResearchArea] = useState('Artificial Intelligence & ML');
  const [researchQuestions, setResearchQuestions] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const suggestedTopics = [
    {
      topic: 'Precision Agriculture with Multispectral UAV Remote Sensing',
      area: 'Agriculture & AgriTech',
      questions: 'How does high-resolution spatial NDVI predict regional crop yield and soil moisture anomalies?'
    },
    {
      topic: 'Post-Quantum Cryptography & Lattice-Based Key Encapsulation',
      area: 'Cybersecurity & Cryptography',
      questions: 'What are the computational latency and memory tradeoffs of NIST Kyber vs classical RSA?'
    },
    {
      topic: 'CRISPR-Cas9 Off-Target Mutation Screening with Deep Models',
      area: 'Healthcare & Medicine',
      questions: 'Does multimodal sequence embedding predict non-homologous end-joining off-target cuts?'
    },
    {
      topic: 'Zero-Knowledge Rollup Scalability and State Bloat in Blockchains',
      area: 'Blockchain & Distributed Systems',
      questions: 'Can state trie pruning reduce layer-2 transaction verification latency below 50ms?'
    },
    {
      topic: 'Sim-to-Real Policy Transfer in Autonomous Drone Navigation',
      area: 'Robotics & Control',
      questions: 'Does dynamic domain randomization prevent catastrophic collision under aerodynamic wind gusts?'
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    onSubmit({
      topic: topic.trim(),
      publication_period: publicationPeriod,
      max_papers: maxPapers,
      research_area: researchArea,
      research_questions: researchQuestions.trim() || undefined
    });
  };

  const handleApplyPreset = (preset: typeof suggestedTopics[0]) => {
    setTopic(preset.topic);
    setResearchArea(preset.area);
    setResearchQuestions(preset.questions);
    setShowAdvanced(true);
  };

  return (
    <div className="relative rounded-2xl bg-gradient-to-b from-slate-900 via-[#0d1424] to-slate-950 border border-slate-800 shadow-2xl p-6 sm:p-8">
      {/* Card Header */}
      <div className="max-w-3xl mb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-medium mb-3">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Autonomous AI Research Assistant</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-serif">
          Start New Autonomous Research Session
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
          Formulate your scientific topic. ResearchX queries arXiv and Semantic Scholar APIs, parses verified PDFs with PyMuPDF, synthesizes evidence-backed gaps, and designs formal testable experiments.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 1. Required Research Topic */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-white flex items-center space-x-1.5">
              <span>Research Topic or Scientific Question</span>
              <span className="text-rose-400">*</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono">Required</span>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <textarea
              rows={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter ANY scientific research topic across AI, Agriculture, Healthcare, Cybersecurity, Blockchain, Robotics, Energy, etc..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/90 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition shadow-inner resize-none"
              required
            />
          </div>
        </div>

        {/* Preset Topic Buttons */}
        <div className="flex items-center flex-wrap gap-2 text-xs">
          <span className="text-slate-400 font-medium">Quick Presets:</span>
          {suggestedTopics.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleApplyPreset(item)}
              className="px-2.5 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 text-slate-300 hover:text-white transition text-[11px]"
            >
              {item.topic}
            </button>
          ))}
        </div>

        {/* Toggle Advanced / Optional Parameters */}
        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1.5"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{showAdvanced ? 'Hide Optional Parameters' : 'Show Optional Parameters (Publication Period, Area, Questions)'}</span>
          </button>
          <span className="text-[11px] text-slate-500">Default settings optimized for academic rigor</span>
        </div>

        {/* Advanced Optional Parameters Grid */}
        {showAdvanced && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 animate-fadeIn">
            {/* 2. Optional Publication Period */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                Publication Period
              </label>
              <select
                value={publicationPeriod}
                onChange={(e) => setPublicationPeriod(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Any Time">Any Time</option>
                <option value="Last 1 Year (2025-2026)">Last 1 Year (2025-2026)</option>
                <option value="Last 2 Years (2024-2026)">Last 2 Years (2024-2026)</option>
                <option value="Last 3 Years (2023-2026)">Last 3 Years (2023-2026)</option>
                <option value="Last 5 Years (2021-2026)">Last 5 Years (2021-2026)</option>
              </select>
            </div>

            {/* 3. Optional Maximum Number of Papers */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block">
                  Max Papers to Ingest
                </label>
                <span className="font-mono text-xs font-bold text-indigo-400">{maxPapers} papers</span>
              </div>
              <input
                type="range"
                min="2"
                max="12"
                value={maxPapers}
                onChange={(e) => setMaxPapers(parseInt(e.target.value))}
                className="w-full accent-indigo-500 mt-2"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>2 (Fast)</span>
                <span>5 (Standard)</span>
                <span>12 (Comprehensive)</span>
              </div>
            </div>

            {/* 4. Optional Research Area */}
            <div>
              <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                Research Area
              </label>
              <select
                value={researchArea}
                onChange={(e) => setResearchArea(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="All Areas">All Areas</option>
                <option value="Artificial Intelligence & ML">Artificial Intelligence & ML</option>
                <option value="Natural Language Processing">Natural Language Processing</option>
                <option value="Computer Vision">Computer Vision</option>
                <option value="Biomedical & Healthcare">Biomedical & Healthcare</option>
                <option value="Robotics & Autonomous Systems">Robotics & Autonomous Systems</option>
                <option value="Physics & Mathematics">Physics & Mathematics</option>
              </select>
            </div>

            {/* 5. Optional Research Questions */}
            <div className="md:col-span-3 pt-2">
              <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider block mb-1.5">
                Optional Guiding Research Questions
              </label>
              <textarea
                rows={2}
                value={researchQuestions}
                onChange={(e) => setResearchQuestions(e.target.value)}
                placeholder="Specific sub-questions to guide gap discovery (e.g. 1. Does length bias cause mathematical failure? 2. What are the GPU memory bottlenecks?)"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Action Buttons: Autonomous Research vs Separate Demo Showcase */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800/80">
          <div className="flex items-center space-x-3">
            <span className="text-xs text-slate-400">
              Unique session isolated in SQLite memory
            </span>
            {onLaunchDemo && (
              <button
                type="button"
                onClick={onLaunchDemo}
                className="px-3 py-1.5 rounded-lg bg-purple-950/50 hover:bg-purple-900/60 border border-purple-700/50 text-purple-300 hover:text-white text-xs font-medium transition"
                title="Explore precomputed demonstration showcase without live execution"
              >
                <span>Launch Demo Mode</span>
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !topic.trim()}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 transition-all duration-200 active:scale-95"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Initializing Session...</span>
              </>
            ) : (
              <>
                <span>Launch Autonomous Research</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
