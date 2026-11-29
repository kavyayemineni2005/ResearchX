import React, { useState } from 'react';
import { ShieldCheck, CheckSquare, Square, ArrowRight } from './icons';
import { Paper } from '../types';

interface HumanApprovalModalProps {
  papers: Paper[];
  onApprove: (approvedIds: string[]) => void;
}

export const HumanApprovalModal: React.FC<HumanApprovalModalProps> = ({ papers, onApprove }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(papers.map(p => p.id));

  const toggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedIds.length === papers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(papers.map(p => p.id));
    }
  };

  const handleConfirm = () => {
    onApprove(selectedIds.length > 0 ? selectedIds : papers.map(p => p.id));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Human-in-the-Loop Approval Checkpoint</h3>
              <p className="text-xs text-slate-400">Review candidate papers discovered by the agent before full PDF extraction</p>
            </div>
          </div>
          <button
            onClick={toggleAll}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-mono"
          >
            {selectedIds.length === papers.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>

        {/* Paper List */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {papers.map((paper) => {
            const isChecked = selectedIds.includes(paper.id);
            return (
              <div
                key={paper.id}
                onClick={() => toggleSelect(paper.id)}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start space-x-3 ${
                  isChecked
                    ? 'bg-indigo-950/30 border-indigo-600/60 shadow-sm'
                    : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 opacity-60'
                }`}
              >
                <div className="mt-0.5 shrink-0 text-indigo-400">
                  {isChecked ? <CheckSquare className="w-4 h-4 text-indigo-400" /> : <Square className="w-4 h-4 text-slate-600" />}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-start justify-between">
                    <h4 className="text-sm font-semibold text-slate-200">{paper.title}</h4>
                    {paper.arxiv_id && (
                      <span className="text-[11px] font-mono text-indigo-300 bg-indigo-950 border border-indigo-800/60 px-2 py-0.5 rounded ml-2 shrink-0">
                        arXiv:{paper.arxiv_id}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">{paper.authors} ({paper.year || 2023})</p>
                  <p className="text-xs text-slate-300 line-clamp-2 pt-1">{paper.abstract}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-950 px-6 py-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Selected <strong className="text-white font-mono">{selectedIds.length}</strong> of {papers.length} papers
          </span>
          <button
            onClick={handleConfirm}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium text-xs shadow-lg shadow-emerald-900/30 transition"
          >
            <span>Approve & Continue Ingestion</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
