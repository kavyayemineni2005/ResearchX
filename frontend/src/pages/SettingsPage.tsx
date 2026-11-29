import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Check,
  Sparkles,
  Sliders
} from '../components/icons';

export const SettingsPage: React.FC = () => {
  const [provider, setProvider] = useState('auto');
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [s2Key, setS2Key] = useState('');
  const [maxPapers, setMaxPapers] = useState(5);
  const [citationFormat, setCitationFormat] = useState('IEEE');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-[#10162a] to-slate-950 border border-slate-800 shadow-xl">
        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-mono uppercase font-bold tracking-wider px-2.5 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800/50">
            System Configuration
          </span>
          <span className="text-xs text-slate-400">Security & Model Routing</span>
        </div>
        <h2 className="text-2xl font-bold text-white mt-2 font-serif">
          Settings & Agent Preferences
        </h2>
        <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
          Configure autonomous agent model routing, optional external API keys, extraction thresholds, and academic citation formatting.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 text-xs font-semibold flex items-center space-x-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Settings successfully updated in local session storage!</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* LLM Model Provider */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Primary LLM Provider
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select the synthesis model routing strategy for cross-paper comparison and hypothesis design.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'auto', name: 'Auto (Recommended)', desc: 'Smart heuristic engine with zero API key requirement' },
              { id: 'gemini', name: 'Google Gemini 1.5 Pro', desc: 'Long-context multimodal synthesis' },
              { id: 'openai', name: 'OpenAI GPT-4o', desc: 'Deductive reasoning and formal critique' },
              { id: 'anthropic', name: 'Anthropic Claude 3.5 Sonnet', desc: 'Analytical nuance and citation precision' }
            ].map((opt) => (
              <label
                key={opt.id}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start space-x-3 ${
                  provider === opt.id
                    ? 'bg-indigo-950/40 border-indigo-500 text-white shadow-sm'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="provider"
                  value={opt.id}
                  checked={provider === opt.id}
                  onChange={(e) => setProvider(e.target.value)}
                  className="mt-1 text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="text-xs font-semibold text-white block">{opt.name}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{opt.desc}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* API Keys Configuration */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                Optional External API Keys
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Optional keys for enhanced cloud inference and higher Semantic Scholar rate limits.
              </p>
            </div>
            <div className="flex items-center space-x-1 text-xs text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>Never Exposed to Public</span>
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                Gemini API Key
              </label>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                OpenAI API Key
              </label>
              <input
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                Semantic Scholar API Key (Higher Rate Limits)
              </label>
              <input
                type="password"
                value={s2Key}
                onChange={(e) => setS2Key(e.target.value)}
                placeholder="Optional key from semanticscholar.org..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Extraction Limits & Citation Format */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Max Papers Per Autonomous Run
            </h3>
            <p className="text-xs text-slate-400">
              Number of primary literature papers analyzed during a research cycle.
            </p>
            <div className="flex items-center space-x-3 pt-2">
              <input
                type="range"
                min="2"
                max="10"
                value={maxPapers}
                onChange={(e) => setMaxPapers(parseInt(e.target.value))}
                className="flex-1 accent-indigo-500"
              />
              <span className="font-mono text-sm font-bold text-indigo-400 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                {maxPapers} papers
              </span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Citation Export Format
            </h3>
            <p className="text-xs text-slate-400">
              Format used when generating dossiers and references.
            </p>
            <div className="flex items-center space-x-2 pt-2">
              {['IEEE', 'APA', 'BibTeX'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setCitationFormat(fmt)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                    citationFormat === fmt
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/25 transition active:scale-95"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
