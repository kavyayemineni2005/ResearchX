import React from 'react';
import { BookOpen, ExternalLink, CheckCircle2, Award } from './icons';
import { Paper } from '../types';

interface PaperCatalogProps {
  papers: Paper[];
}

export const PaperCatalog: React.FC<PaperCatalogProps> = ({ papers }) => {
  if (papers.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-sm">
        No academic papers discovered yet. Launch an autonomous cycle to populate literature.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BookOpen className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Discovered Academic Literature</h3>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
          {papers.length} Papers Ingested
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {papers.map((paper) => (
          <div
            key={paper.id}
            className="bg-slate-900/80 border border-slate-800 hover:border-slate-700 rounded-xl p-5 shadow-lg flex flex-col justify-between space-y-3 transition"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <span className="text-[11px] font-mono text-indigo-300 bg-indigo-950/80 border border-indigo-800/50 px-2 py-0.5 rounded">
                  {paper.arxiv_id ? `arXiv:${paper.arxiv_id}` : paper.source}
                </span>
                {paper.citation_count > 0 && (
                  <span className="text-[11px] text-amber-400/90 font-mono flex items-center space-x-1">
                    <Award className="w-3.5 h-3.5" />
                    <span>{paper.citation_count} citations</span>
                  </span>
                )}
              </div>

              <h4 className="text-sm font-semibold text-slate-100 leading-snug line-clamp-2">
                {paper.title}
              </h4>
              <p className="text-xs text-slate-400">{paper.authors} ({paper.year || 2023})</p>
              <p className="text-xs text-slate-300/80 line-clamp-3 leading-relaxed pt-1">
                {paper.abstract}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                {paper.is_extracted && (
                  <span className="text-[11px] text-emerald-400 flex items-center space-x-1 bg-emerald-950/50 border border-emerald-800/40 px-2 py-0.5 rounded">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{paper.claims_count || 1} Verified Claims</span>
                  </span>
                )}
              </div>

              {paper.pdf_url && (
                <a
                  href={paper.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 transition font-medium"
                >
                  <span>Read Paper</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
