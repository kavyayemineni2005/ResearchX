import React from 'react';
import { FileJson, FileText } from './icons';
import { ResearchDossier } from '../types';

interface DossierExportProps {
  dossier: ResearchDossier;
}

export const DossierExport: React.FC<DossierExportProps> = ({ dossier }) => {
  const downloadMarkdown = () => {
    let md = `# ResearchX Scientific Dossier: ${dossier.run.topic}\n\n`;
    md += `**Date:** ${new Date().toISOString()}\n`;
    md += `**Status:** ${dossier.run.status}\n`;
    md += `**Summary:** ${dossier.summary || 'Autonomous investigation concluded.'}\n\n`;

    md += `## 1. Discovered Literature (${dossier.papers.length} Papers)\n\n`;
    dossier.papers.forEach((p, i) => {
      md += `### ${i + 1}. ${p.title}\n`;
      md += `- **Authors:** ${p.authors} (${p.year || 2023})\n`;
      if (p.arxiv_id) md += `- **arXiv ID:** [${p.arxiv_id}](https://arxiv.org/abs/${p.arxiv_id})\n`;
      md += `- **Abstract:** ${p.abstract}\n\n`;
    });

    md += `## 2. Evidence-Backed Research Gaps\n\n`;
    dossier.gaps.forEach((g, i) => {
      md += `### Gap ${i + 1}: ${g.title}\n`;
      md += `- **Category:** ${g.gap_category}\n`;
      md += `- **Description:** ${g.description}\n`;
      if (g.supporting_evidence?.length > 0) {
        md += `- **Supporting Evidence:**\n`;
        g.supporting_evidence.forEach(ev => {
          md += `  - *${ev.paper_title}* [${ev.section}]: "${ev.quote}"\n`;
        });
      }
      md += `\n`;
    });

    md += `## 3. Novel Hypotheses & Experiment Protocols\n\n`;
    dossier.hypotheses.forEach((h, i) => {
      md += `### Hypothesis ${i + 1}: ${h.title}\n`;
      md += `- **Statement:** ${h.hypothesis_statement}\n`;
      md += `- **Rationale:** ${h.rationale}\n`;
      if (h.experiments && h.experiments.length > 0) {
        const exp = h.experiments[0];
        md += `- **Methodology:** ${exp.methodology}\n`;
        md += `- **Datasets:** ${exp.datasets}\n`;
        md += `- **Evaluation Metrics:** ${exp.evaluation_metrics}\n`;
        md += `- **Expected Outcomes:** ${exp.expected_outcomes}\n`;
      }
      md += `\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ResearchX_${dossier.run.topic.replace(/[^a-zA-Z0-9]/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ResearchX_${dossier.run.topic.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center justify-between">
      <div>
        <h4 className="text-sm font-bold text-white">Export Research Dossier</h4>
        <p className="text-xs text-slate-400">Download complete evidence-linked findings for offline evaluation or publication</p>
      </div>

      <div className="flex items-center space-x-3">
        <button
          onClick={downloadMarkdown}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
        >
          <FileText className="w-4 h-4 text-indigo-400" />
          <span>Export Markdown (.md)</span>
        </button>

        <button
          onClick={downloadJSON}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
        >
          <FileJson className="w-4 h-4 text-emerald-400" />
          <span>Export JSON (.json)</span>
        </button>
      </div>
    </div>
  );
};
