import React, { useEffect, useRef } from 'react';
import { Terminal, CheckCircle2, Circle } from './icons';
import { ExecutionLogItem } from '../types';

interface ExecutionConsoleProps {
  logs: ExecutionLogItem[];
  status: string;
}

const AGENT_STEPS = [
  { key: 'discovering', label: 'Paper Discovery' },
  { key: 'awaiting_approval', label: 'Human Review' },
  { key: 'ingesting', label: 'PDF Extraction' },
  { key: 'analyzing', label: 'Comparative Matrix' },
  { key: 'gaps', label: 'Gap Discovery' },
  { key: 'hypothesizing', label: 'Hypothesis Design' },
  { key: 'verifying', label: 'Safety Verification' }
];

export const ExecutionConsole: React.FC<ExecutionConsoleProps> = ({ logs, status }) => {
  const terminalBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getCurrentStepIndex = () => {
    if (status === 'completed') return AGENT_STEPS.length;
    const idx = AGENT_STEPS.findIndex(s => s.key === status);
    return idx >= 0 ? idx : 0;
  };

  const currentIdx = getCurrentStepIndex();

  const getLogBadge = (level: string) => {
    switch (level) {
      case 'STEP':
        return <span className="bg-indigo-900/60 text-indigo-300 border border-indigo-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">STEP</span>;
      case 'HITL':
        return <span className="bg-amber-900/60 text-amber-300 border border-amber-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">HITL</span>;
      case 'WARN':
        return <span className="bg-yellow-900/60 text-yellow-300 border border-yellow-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">WARN</span>;
      case 'ERROR':
        return <span className="bg-rose-900/60 text-rose-300 border border-rose-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">ERROR</span>;
      default:
        return <span className="bg-slate-800 text-slate-400 border border-slate-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold">INFO</span>;
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col h-[480px]">
      {/* Top Header */}
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-mono font-semibold text-slate-300 tracking-wide">Autonomous Agent Execution Terminal</span>
        </div>
        <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
          <span>LIVE SSE STREAM</span>
        </div>
      </div>

      {/* Stepper Progress Bar */}
      <div className="bg-slate-950/70 border-b border-slate-800/80 px-4 py-2.5 overflow-x-auto">
        <div className="flex items-center justify-between min-w-[600px] text-xs">
          {AGENT_STEPS.map((step, idx) => {
            const isDone = idx < currentIdx || status === 'completed';
            const isCurrent = idx === currentIdx && status !== 'completed';
            return (
              <div key={step.key} className="flex items-center space-x-1.5">
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : isCurrent ? (
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin shrink-0" />
                ) : (
                  <Circle className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                )}
                <span className={`text-[11px] whitespace-nowrap ${isDone ? 'text-slate-300 font-medium' : isCurrent ? 'text-indigo-400 font-bold' : 'text-slate-500'}`}>
                  {step.label}
                </span>
                {idx < AGENT_STEPS.length - 1 && (
                  <span className="text-slate-700 px-1">→</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Terminal Output */}
      <div className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-2 bg-slate-950/90 text-slate-300 selection:bg-indigo-900 selection:text-white">
        {logs.length === 0 ? (
          <div className="text-slate-600 italic py-12 text-center font-sans text-sm">
            Agent terminal ready. Enter a topic above to initiate discovery...
          </div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="flex items-start space-x-2 leading-relaxed hover:bg-slate-900/40 p-1 rounded transition">
              <span className="text-slate-500 shrink-0 select-none">
                {log.timestamp ? log.timestamp.split('T')[1]?.slice(0, 8) : '00:00:00'}
              </span>
              <span className="shrink-0">{getLogBadge(log.level)}</span>
              <span className="text-indigo-400/90 shrink-0 font-semibold">[{log.node_name}]</span>
              <span className="text-slate-200 flex-1 break-words">{log.message}</span>
            </div>
          ))
        )}
        <div ref={terminalBottomRef} />
      </div>
    </div>
  );
};
