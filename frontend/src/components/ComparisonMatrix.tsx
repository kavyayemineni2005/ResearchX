import React from 'react';
import { Layers, AlertCircle } from './icons';
import { ComparisonRow } from '../types';

interface ComparisonMatrixProps {
  matrix: ComparisonRow[];
}

export const ComparisonMatrix: React.FC<ComparisonMatrixProps> = ({ matrix }) => {
  if (matrix.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-sm">
        Comparative analysis not compiled yet. Agent will synthesize this matrix after PDF ingestion.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Layers className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Cross-Paper Comparative Matrix</h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">
          Methodologies, Datasets & Empirical Limitations
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/80 shadow-xl">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="px-5 py-3.5 font-semibold">Paper & Citation</th>
              <th className="px-5 py-3.5 font-semibold">Core Methodology</th>
              <th className="px-5 py-3.5 font-semibold">Datasets & Benchmarks</th>
              <th className="px-5 py-3.5 font-semibold">Key Empirical Findings</th>
              <th className="px-5 py-3.5 font-semibold">Documented Limitations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {matrix.map((row, idx) => (
              <tr key={idx} className="hover:bg-slate-800/30 transition">
                <td className="px-5 py-4 font-medium text-white max-w-[220px]">
                  <div className="font-semibold text-slate-100">{row.paper_title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{row.authors} ({row.year || 2023})</div>
                  {row.arxiv_id && (
                    <span className="inline-block mt-1 text-[10px] font-mono text-indigo-400 bg-indigo-950 border border-indigo-900 px-1.5 py-0.5 rounded">
                      arXiv:{row.arxiv_id}
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-slate-300 max-w-[200px] leading-relaxed">
                  {row.core_methodology}
                </td>
                <td className="px-5 py-4 text-indigo-300 font-mono text-[11px] max-w-[180px]">
                  {row.datasets_used}
                </td>
                <td className="px-5 py-4 text-slate-300 max-w-[240px] leading-relaxed">
                  <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/80">
                    {row.key_findings}
                  </div>
                </td>
                <td className="px-5 py-4 text-rose-300/90 max-w-[220px] leading-relaxed">
                  <div className="flex items-start space-x-1.5 bg-rose-950/20 p-2.5 rounded-lg border border-rose-900/40">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{row.limitations}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
