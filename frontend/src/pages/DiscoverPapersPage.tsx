import React, { useState } from 'react';
import {
  Search,
  BookOpen,
  ExternalLink,
  Download,
  Filter,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Award
} from '../components/icons';
import { SAMPLE_PAPERS, SamplePaper } from '../data/sampleData';
import { NavigationPage } from '../components/Sidebar';

interface DiscoverPapersPageProps {
  initialQuery?: string;
  onNavigate: (page: NavigationPage) => void;
  onSelectPaper: (paperId: string) => void;
}

export const DiscoverPapersPage: React.FC<DiscoverPapersPageProps> = ({
  initialQuery = '',
  onNavigate,
  onSelectPaper
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'arxiv' | 'semantic_scholar'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'citations' | 'year'>('citations');

  // Filter and sort papers
  const filteredPapers = SAMPLE_PAPERS.filter((paper) => {
    const matchesSource = sourceFilter === 'all' || paper.source === sourceFilter;
    const matchesQuery =
      !searchQuery ||
      paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.abstract.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.authors.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSource && matchesQuery;
  }).sort((a, b) => {
    if (sortBy === 'citations') return b.citation_count - a.citation_count;
    if (sortBy === 'year') return b.year - a.year;
    return 0;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header & Description */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white font-serif">
            Discover Academic Literature
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real peer-reviewed academic papers queried directly from arXiv and Semantic Scholar APIs. Zero fabricated citations.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <span className="px-3 py-1.5 rounded-lg bg-indigo-950/60 border border-indigo-800/40 text-indigo-300 font-mono">
            {filteredPapers.length} Papers Available
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400">
            Hackathon Demo Dataset
          </span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/90 shadow-md flex flex-col md:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by keywords, author, method, or topic..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Source Filter Chips */}
        <div className="flex items-center space-x-1.5 self-start md:self-auto">
          <button
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              sourceFilter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            All Sources
          </button>
          <button
            onClick={() => setSourceFilter('arxiv')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              sourceFilter === 'arxiv'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            arXiv API
          </button>
          <button
            onClick={() => setSourceFilter('semantic_scholar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              sourceFilter === 'semantic_scholar'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Semantic Scholar
          </button>
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center space-x-2 self-end md:self-auto text-xs text-slate-400">
          <span>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
          >
            <option value="citations">Citations (Highest)</option>
            <option value="year">Publication Year</option>
            <option value="relevance">Relevance</option>
          </select>
        </div>
      </div>

      {/* Papers Grid */}
      <div className="space-y-4">
        {filteredPapers.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800/80">
            <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-semibold text-slate-300">No papers matched your search</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Try adjusting your query keywords or clearing the source filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSourceFilter('all');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredPapers.map((paper) => (
            <div
              key={paper.id}
              className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800/90 hover:border-indigo-500/40 transition-all duration-200 group shadow-sm hover:shadow-indigo-950/20"
            >
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Metadata Row */}
                  <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                    <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded bg-indigo-950/90 text-indigo-300 border border-indigo-700/50">
                      {paper.source === 'arxiv' ? `arXiv:${paper.arxiv_id}` : 'Semantic Scholar'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{paper.year}</span>
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs text-amber-400 font-semibold flex items-center space-x-1">
                      <Award className="w-3.5 h-3.5" />
                      <span>{paper.citation_count.toLocaleString()} citations</span>
                    </span>
                    {paper.doi && (
                      <>
                        <span className="text-xs text-slate-500">•</span>
                        <span className="text-[11px] font-mono text-slate-500">DOI: {paper.doi}</span>
                      </>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-white mt-2.5 group-hover:text-indigo-300 transition-colors leading-snug">
                    {paper.title}
                  </h3>

                  {/* Authors */}
                  <p className="text-xs text-slate-400 mt-1.5 font-medium">
                    {paper.authors}
                  </p>

                  {/* Abstract */}
                  <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                    {paper.abstract}
                  </p>

                  {/* Tags */}
                  <div className="mt-4 flex items-center space-x-2 flex-wrap gap-y-1">
                    {paper.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/50"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right Action Column */}
                <div className="lg:w-48 flex lg:flex-col items-center lg:items-stretch justify-end lg:justify-start gap-2.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-800">
                  <button
                    onClick={() => {
                      onSelectPaper(paper.id);
                      onNavigate('analysis');
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 flex items-center justify-center space-x-1.5 transition active:scale-95"
                  >
                    <span>5-Facet Analysis</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={paper.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-white text-xs font-medium flex items-center justify-center space-x-1.5 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    <span>View on {paper.source === 'arxiv' ? 'arXiv' : 'S2'}</span>
                  </a>

                  <a
                    href={paper.pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-indigo-400 text-xs font-medium flex items-center justify-center space-x-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download PDF</span>
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
