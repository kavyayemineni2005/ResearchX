import React, { useState } from 'react';
import {
  FileText,
  AlertOctagon,
  Sparkles,
  ExternalLink,
  Download,
  Quote,
  ShieldCheck,
  ArrowRight,
  BookOpen
} from '../components/icons';
import { SAMPLE_ANALYSES, SAMPLE_PAPERS } from '../data/sampleData';
import { NavigationPage } from '../components/Sidebar';

interface PaperAnalysisPageProps {
  selectedPaperId?: string;
  onNavigate: (page: NavigationPage) => void;
  onSelectPaper: (paperId: string) => void;
}

export const PaperAnalysisPage: React.FC<PaperAnalysisPageProps> = ({
  selectedPaperId = 'p1',
  onNavigate,
  onSelectPaper
}) => {
  const [currentId, setCurrentId] = useState(selectedPaperId);
  const analysis = SAMPLE_ANALYSES[currentId] || SAMPLE_ANALYSES.p1;
  const paper = SAMPLE_PAPERS.find((p) => p.id === currentId) || SAMPLE_PAPERS[0];

  const handlePaperChange = (id: string) => {
    setCurrentId(id);
    onSelectPaper(id);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Paper Selector & Title Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0d1527] to-slate-950 border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
                PyMuPDF Verified Extraction
              </span>
              <span className="text-xs text-slate-400">5-Facet Scientific Breakdown</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-2 font-serif">
              {paper.title}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {paper.authors} • <span className="text-slate-300 font-semibold">{paper.year}</span> •{' '}
              <span className="text-amber-400 font-medium">{paper.citation_count.toLocaleString()} citations</span>
            </p>
          </div>

          <div className="flex items-center space-x-2.5 self-start md:self-center">
            <a
              href={paper.source_url}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 hover:text-white flex items-center space-x-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>arXiv Source</span>
            </a>
            <a
              href={paper.pdf_url}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-xs text-indigo-300 font-medium flex items-center space-x-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PDF</span>
            </a>
          </div>
        </div>

        {/* Paper Switching Tabs */}
        <div className="mt-4 flex items-center space-x-2 overflow-x-auto pb-1">
          <span className="text-xs text-slate-400 font-medium mr-1 whitespace-nowrap">Analyzed Papers:</span>
          {Object.keys(SAMPLE_ANALYSES).map((id) => {
            const p = SAMPLE_PAPERS.find((item) => item.id === id);
            if (!p) return null;
            const isSelected = currentId === id;
            return (
              <button
                key={id}
                onClick={() => handlePaperChange(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/20'
                    : 'bg-slate-800/70 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {p.arxiv_id || p.id} • {p.title.split(':')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5 Core Facets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1. Research Problem */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-amber-900/30 hover:border-amber-700/50 transition-all duration-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400">
                1. Research Problem
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded">
              Core Challenge
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {analysis.research_problem}
          </p>
        </div>

        {/* 2. Methodology */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-cyan-900/30 hover:border-cyan-700/50 transition-all duration-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-400">
                2. Methodology & Approach
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded">
              Algorithmic Formulation
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {analysis.methodology}
          </p>
        </div>

        {/* 3. Key Findings */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-emerald-900/30 hover:border-emerald-700/50 transition-all duration-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-400">
                3. Key Empirical Findings
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded">
              Benchmark Gains
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {analysis.key_findings}
          </p>
        </div>

        {/* 4. Limitations */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-rose-900/30 hover:border-rose-700/50 transition-all duration-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
              <h3 className="text-sm font-bold uppercase tracking-wider text-rose-400">
                4. Stated Limitations
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded">
              Boundary Conditions
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            {analysis.limitations}
          </p>
        </div>
      </div>

      {/* 5. Future Research Directions (Full Width) */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-purple-900/30 hover:border-purple-700/50 transition-all duration-200 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span>
            <h3 className="text-sm font-bold uppercase tracking-wider text-purple-400">
              5. Future Research Directions
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-800/80 px-2 py-0.5 rounded">
            Unexplored Horizons
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          {analysis.future_directions}
        </p>
      </div>

      {/* Verified PDF Quote Citations */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Quote className="w-5 h-5 text-indigo-400" />
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">
              Verified Primary Text Citations (PyMuPDF)
            </h4>
          </div>
          <span className="inline-flex items-center text-xs text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
            Direct Document Grounding
          </span>
        </div>

        <div className="space-y-3">
          {analysis.verified_claims.map((claim, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start space-x-3"
            >
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 mt-0.5">
                <Quote className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-slate-200 italic leading-relaxed">
                  "{claim.quote}"
                </p>
                <div className="mt-2 flex items-center space-x-3 text-[11px] text-slate-500">
                  <span>Section: <span className="text-slate-300 font-medium">{claim.section}</span></span>
                  <span>•</span>
                  <span>Page: <span className="text-slate-300 font-mono font-medium">{claim.page}</span></span>
                  <span>•</span>
                  <span className="text-emerald-400 font-medium">Confidence: {claim.confidence.toUpperCase()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Navigation to Research Gaps */}
        <div className="pt-2 flex items-center justify-between">
          <p className="text-xs text-slate-400">
            Cross-compare limitations from this paper with other studies to identify scientific gaps.
          </p>
          <button
            onClick={() => onNavigate('gaps')}
            className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-semibold flex items-center space-x-1.5 transition"
          >
            <span>Explore Derived Gaps</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
