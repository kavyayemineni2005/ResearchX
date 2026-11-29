import React, { useState, useEffect, useRef } from 'react';
import {
  EXECUTION_STAGES,
  ExecutionLogItem,
  ResearchRun,
  ExecutionStageIndex
} from '../types';
import { apiClient } from '../api/client';
import {
  Terminal,
  CheckCircle2,
  Circle,
  AlertCircle,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock,
  RotateCw,
  XCircle,
  FileCheck
} from './icons';

interface ResearchProgressScreenProps {
  runId: string;
  topic: string;
  isDemo?: boolean;
  onViewResults: () => void;
  onCancel: () => void;
  onSwitchToDemo?: () => void;
}

export const ResearchProgressScreen: React.FC<ResearchProgressScreenProps> = ({
  runId,
  topic,
  isDemo = false,
  onViewResults,
  onCancel,
  onSwitchToDemo
}) => {
  const [currentStage, setCurrentStage] = useState<ExecutionStageIndex>(1);
  const [completedStages, setCompletedStages] = useState<number[]>([]);
  const [logs, setLogs] = useState<ExecutionLogItem[]>([]);
  const [runStatus, setRunStatus] = useState<ResearchRun['status']>(isDemo ? 'discovering' : 'idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isAborting, setIsAborting] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);

  const logsEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<any>(null);

  // Auto-scroll terminal
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Elapsed timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  // Map backend status to stages
  const mapBackendStatusToStage = (status: string, latestLog?: string): ExecutionStageIndex => {
    const text = (latestLog || '').toLowerCase();
    if (status === 'completed') return 9;
    if (status === 'verifying') return 9;
    if (status === 'hypothesizing') {
      if (text.includes('experiment') || text.includes('baseline') || text.includes('metric')) return 8;
      return 7;
    }
    if (status === 'gaps') return 6;
    if (status === 'analyzing') {
      if (text.includes('comparative') || text.includes('matrix') || text.includes('cross-paper')) return 5;
      return 4;
    }
    if (status === 'ingesting') return 3;
    if (status === 'discovering' || status === 'awaiting_approval') {
      if (text.includes('collect') || text.includes('dedup') || text.includes('doi')) return 2;
      return 1;
    }
    return 1;
  };

  // Demo simulation mode
  useEffect(() => {
    if (!isDemo) return;

    const demoEvents: { stage: ExecutionStageIndex; delayMs: number; level: ExecutionLogItem['level']; message: string }[] = [
      { stage: 1, delayMs: 800, level: 'STEP', message: `[Stage 1/9] Searching arXiv API for query: "${topic}"` },
      { stage: 1, delayMs: 1800, level: 'INFO', message: 'Query returned 5 primary candidate papers matching query criteria.' },
      { stage: 2, delayMs: 3000, level: 'STEP', message: '[Stage 2/9] Collecting papers and validating DOIs via Semantic Scholar fallback.' },
      { stage: 2, delayMs: 4200, level: 'INFO', message: 'Deduplicated 5 peer-reviewed preprints. Initialized session records.' },
      { stage: 3, delayMs: 5800, level: 'STEP', message: '[Stage 3/9] Extracting PDF content using PyMuPDF open-access stream.' },
      { stage: 3, delayMs: 7200, level: 'INFO', message: 'Parsed full-text sections, verified methods, results and bibliographies.' },
      { stage: 4, delayMs: 9000, level: 'STEP', message: '[Stage 4/9] Analyzing individual papers across 5 core facets.' },
      { stage: 4, delayMs: 10800, level: 'INFO', message: 'Extracted: Research Problem, Methodology, Findings, Limitations & Future Work.' },
      { stage: 5, delayMs: 12500, level: 'STEP', message: '[Stage 5/9] Comparing research findings across architectures & benchmarks.' },
      { stage: 5, delayMs: 14200, level: 'INFO', message: 'Constructed cross-paper comparative matrix with standardized metrics.' },
      { stage: 6, delayMs: 16000, level: 'STEP', message: '[Stage 6/9] Identifying evidence-backed candidate research gaps.' },
      { stage: 6, delayMs: 17800, level: 'INFO', message: 'Synthesized 3 empirical gaps with explicit quotes and page references.' },
      { stage: 7, delayMs: 19500, level: 'STEP', message: '[Stage 7/9] Generating testable AI-assisted hypotheses.' },
      { stage: 7, delayMs: 21200, level: 'INFO', message: 'Formulated 2 falsifiable hypotheses addressing identified gaps.' },
      { stage: 8, delayMs: 23000, level: 'STEP', message: '[Stage 8/9] Designing experiments, baselines and evaluation metrics.' },
      { stage: 8, delayMs: 24800, level: 'INFO', message: 'Constructed formal protocol: datasets, baselines, metrics and statistical tests.' },
      { stage: 9, delayMs: 26500, level: 'STEP', message: '[Stage 9/9] Preparing final research report & verifying citations.' },
      { stage: 9, delayMs: 28000, level: 'INFO', message: 'Autonomous research session complete. Scientific dossier compiled successfully.' }
    ];

    const timeouts = demoEvents.map((evt) => {
      return setTimeout(() => {
        setCurrentStage(evt.stage);
        setCompletedStages((prev) => Array.from(new Set([...prev, ...(evt.stage > 1 ? Array.from({ length: evt.stage - 1 }, (_, i) => i + 1) : [])])));
        setLogs((prev) => [
          ...prev,
          {
            timestamp: new Date().toLocaleTimeString(),
            node_name: `stage_${evt.stage}`,
            level: evt.level,
            message: evt.message
          }
        ]);
        if (evt.stage === 9 && evt.message.includes('complete')) {
          setRunStatus('completed');
          setCompletedStages([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        }
      }, evt.delayMs);
    });

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [isDemo, topic]);

  // Live backend execution polling and SSE
  useEffect(() => {
    if (isDemo || !runId) return;

    let sse: EventSource | null = null;
    let pollInterval: any = null;

    const connectLiveStream = () => {
      try {
        sse = apiClient.connectSSE(runId, (eventData) => {
          if (eventData && eventData.message) {
            setLogs((prev) => [
              ...prev,
              {
                timestamp: eventData.timestamp || new Date().toLocaleTimeString(),
                node_name: eventData.node_name || 'agent',
                level: eventData.level || 'INFO',
                message: eventData.message
              }
            ]);
          }
        });
      } catch (err) {
        console.warn('SSE connection failed, relying on polling:', err);
      }
    };

    const pollStatus = async () => {
      try {
        const runData = await apiClient.fetchRun(runId);
        setRunStatus(runData.status);

        // Fetch logs
        const liveLogs = await apiClient.fetchLogs(runId);
        if (liveLogs && liveLogs.length > 0) {
          setLogs(liveLogs);
        }

        const latestMsg = liveLogs && liveLogs.length > 0 ? liveLogs[liveLogs.length - 1].message : '';
        const stageIdx = mapBackendStatusToStage(runData.status, latestMsg);
        setCurrentStage(stageIdx);

        if (stageIdx > 1) {
          const finished = Array.from({ length: stageIdx - 1 }, (_, i) => i + 1);
          setCompletedStages(finished);
        }

        if (runData.status === 'completed') {
          setCompletedStages([1, 2, 3, 4, 5, 6, 7, 8, 9]);
          clearInterval(pollInterval);
        } else if (runData.status === 'aborted' || runData.status === 'failed') {
          clearInterval(pollInterval);
        }
      } catch (err: any) {
        setBackendError(err.message || 'Unable to communicate with ResearchX backend at http://127.0.0.1:8000');
      }
    };

    connectLiveStream();
    pollStatus();
    pollInterval = setInterval(pollStatus, 1500);

    return () => {
      if (sse) sse.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [isDemo, runId]);

  const handleAbort = async () => {
    if (isDemo) {
      setRunStatus('aborted');
      return;
    }
    setIsAborting(true);
    try {
      await apiClient.abortRun(runId);
      setRunStatus('aborted');
      setLogs((prev) => [
        ...prev,
        {
          timestamp: new Date().toLocaleTimeString(),
          node_name: 'safety_kill_switch',
          level: 'WARN',
          message: 'Research session manually aborted by user emergency kill-switch.'
        }
      ]);
    } catch (err: any) {
      alert(`Failed to abort run: ${err.message}`);
    } finally {
      setIsAborting(false);
    }
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isCompleted = runStatus === 'completed';
  const isFailed = runStatus === 'failed' || runStatus === 'aborted';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner Status */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0d1424] to-slate-950 border border-slate-800 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2.5">
              {isCompleted ? (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Research Session Complete</span>
                </span>
              ) : isFailed ? (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/80 text-rose-400 border border-rose-800/60">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Session {runStatus === 'aborted' ? 'Aborted' : 'Halted'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-700/60">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping inline-block mr-1" />
                  <span>Autonomous Pipeline Active</span>
                </span>
              )}

              {isDemo ? (
                <span className="px-2.5 py-0.5 rounded text-[11px] font-mono uppercase bg-purple-950/70 text-purple-300 border border-purple-800/40">
                  Interactive Demo Mode
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded text-[11px] font-mono uppercase bg-emerald-950/70 text-emerald-300 border border-emerald-800/40 flex items-center space-x-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Live Backend (Port 8000)</span>
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white mt-3 font-serif line-clamp-2">
              {topic}
            </h2>
            <div className="flex items-center space-x-4 text-xs text-slate-400 mt-1 font-mono">
              <span>Session ID: {runId}</span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
                <span>Elapsed: {formatTimer(elapsedSeconds)}</span>
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-3 self-start md:self-center">
            {isCompleted && (
              <button
                onClick={onViewResults}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-emerald-900/40 flex items-center space-x-2 transition-all transform hover:scale-[1.02]"
              >
                <span>View Complete Results</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {!isCompleted && !isFailed && (
              <>
                {isDemo && (
                  <button
                    onClick={onViewResults}
                    className="px-3.5 py-2 rounded-xl bg-indigo-900/40 hover:bg-indigo-900/60 border border-indigo-700/50 text-indigo-200 text-xs font-semibold transition"
                  >
                    Skip to Dossier
                  </button>
                )}
                <button
                  onClick={handleAbort}
                  disabled={isAborting}
                  className="px-3.5 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 hover:text-white text-xs font-semibold flex items-center space-x-1.5 transition"
                >
                  <XCircle className="w-3.5 h-3.5 text-rose-400" />
                  <span>{isAborting ? 'Aborting...' : 'Abort Run'}</span>
                </button>
              </>
            )}

            {isFailed && (
              <button
                onClick={onCancel}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
            <span>Stage {currentStage} of 9: {EXECUTION_STAGES[currentStage - 1]?.title}</span>
            <span>{isCompleted ? '100%' : `${Math.round(((completedStages.length) / 9) * 100)}%`}</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                isFailed
                  ? 'bg-rose-500'
                  : isCompleted
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400'
              }`}
              style={{
                width: isCompleted
                  ? '100%'
                  : `${Math.max(10, Math.round(((completedStages.length + 0.5) / 9) * 100))}%`
              }}
            />
          </div>
        </div>
      </div>

      {/* Backend Disconnected / Offline State Warning */}
      {backendError && (
        <div className="p-4 rounded-xl bg-amber-950/50 border border-amber-800/60 flex items-start justify-between flex-col sm:flex-row gap-3">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-amber-200">Backend Server Unreachable</h4>
              <p className="text-xs text-amber-300/80 mt-0.5">
                {backendError}. Ensure the FastAPI server is running via `python -m uvicorn app.main:app --port 8000`.
              </p>
            </div>
          </div>
          {onSwitchToDemo && (
            <button
              onClick={onSwitchToDemo}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-semibold whitespace-nowrap self-end sm:self-center transition"
            >
              Switch to Showcase Demo
            </button>
          )}
        </div>
      )}

      {/* 2-Column Split: Left = 9 Stages Checklist; Right = Execution Logs Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 9 Execution Stages */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-indigo-400" />
              <span>Autonomous Execution Workflow</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">9 Core Stages</span>
          </div>

          <div className="space-y-2.5">
            {EXECUTION_STAGES.map((stage) => {
              const isStageDone = completedStages.includes(stage.index) || isCompleted;
              const isStageCurrent = currentStage === stage.index && !isCompleted && !isFailed;
              const isStageFailed = isFailed && currentStage === stage.index;

              return (
                <div
                  key={stage.index}
                  className={`p-3.5 rounded-xl border transition-all duration-300 flex items-start space-x-3 ${
                    isStageDone
                      ? 'bg-slate-900/40 border-emerald-900/40 text-slate-200'
                      : isStageCurrent
                      ? 'bg-indigo-950/30 border-indigo-500/60 text-white shadow-lg shadow-indigo-950/50'
                      : isStageFailed
                      ? 'bg-rose-950/30 border-rose-800/60 text-rose-200'
                      : 'bg-slate-950/40 border-slate-800/50 text-slate-500 opacity-60'
                  }`}
                >
                  {/* Status Icon */}
                  <div className="mt-0.5 shrink-0">
                    {isStageDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : isStageCurrent ? (
                      <div className="w-4 h-4 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
                    ) : isStageFailed ? (
                      <XCircle className="w-4 h-4 text-rose-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-600" />
                    )}
                  </div>

                  {/* Stage Text */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-semibold tracking-wide ${
                        isStageDone
                          ? 'text-emerald-300'
                          : isStageCurrent
                          ? 'text-indigo-300 font-bold'
                          : isStageFailed
                          ? 'text-rose-300 font-bold'
                          : 'text-slate-400'
                      }`}>
                        {stage.index}. {stage.title}
                      </span>
                      {isStageCurrent && (
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          Active
                        </span>
                      )}
                      {isStageDone && (
                        <span className="text-[10px] font-mono uppercase text-emerald-400">
                          Done
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                      {stage.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Execution Terminal */}
        <div className="lg:col-span-7 flex flex-col h-[600px] bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
          {/* Terminal Titlebar */}
          <div className="px-4 py-3 bg-[#0a0f1d] border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-mono font-bold text-slate-300">
                Agent Live Execution Stream
              </span>
            </div>
            <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400">
              <span className={`w-2 h-2 rounded-full ${isCompleted ? 'bg-emerald-400' : isFailed ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse'}`} />
              <span>{isCompleted ? 'COMPLETE' : isFailed ? 'HALTED' : 'STREAMING'}</span>
            </div>
          </div>

          {/* Logs Output Screen */}
          <div className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-2 text-slate-300 bg-slate-950/90">
            {logs.length === 0 ? (
              <div className="text-slate-600 italic py-16 text-center font-sans">
                Initializing autonomous research pipeline...
              </div>
            ) : (
              logs.map((log, index) => {
                const isStep = log.level === 'STEP';
                const isWarn = log.level === 'WARN';
                const isError = log.level === 'ERROR';
                return (
                  <div
                    key={index}
                    className={`flex items-start space-x-2.5 p-1.5 rounded transition ${
                      isStep
                        ? 'bg-indigo-950/30 border-l-2 border-indigo-500 text-indigo-200'
                        : isWarn
                        ? 'bg-amber-950/20 text-amber-200'
                        : isError
                        ? 'bg-rose-950/30 text-rose-300'
                        : 'hover:bg-slate-900/40 text-slate-300'
                    }`}
                  >
                    <span className="text-[10px] text-slate-400 shrink-0 select-none">
                      [{log.timestamp}]
                    </span>
                    <span className={`text-[10px] px-1 py-0.2 rounded font-bold shrink-0 ${
                      isStep
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                        : isWarn
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : isError
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                      {log.level}
                    </span>
                    <span className="text-slate-200 break-words leading-relaxed flex-1">
                      {log.message}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={logsEndRef} />
          </div>

          {/* Terminal Footer */}
          <div className="px-4 py-2.5 bg-[#0a0f1d] border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Log entries: {logs.length}</span>
            {isCompleted && (
              <button
                onClick={onViewResults}
                className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center space-x-1"
              >
                <span>Proceed to Final Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
