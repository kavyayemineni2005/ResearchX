import {
  ResearchRun,
  ResearchDossier,
  ExecutionLogItem,
  Paper,
  ResearchInputParams,
  StudyPackParams,
  StudyPackData,
  StudyStatus
} from '../types';

const API_BASE = 'http://127.0.0.1:8000/api';
const HEALTH_URL = 'http://127.0.0.1:8000/health';

export const apiClient = {
  async checkHealth(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(HEALTH_URL, { signal: controller.signal });
      clearTimeout(timeoutId);
      return res.ok;
    } catch {
      return false;
    }
  },

  async getStudyStatus(apiKey?: string): Promise<StudyStatus> {
    const url = apiKey
      ? `${API_BASE}/study/status?api_key=${encodeURIComponent(apiKey)}`
      : `${API_BASE}/study/status`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to check study AI status (${res.status})`);
    return res.json();
  },

  async generateStudyPack(params: StudyPackParams): Promise<StudyPackData> {
    const res = await fetch(`${API_BASE}/study/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: params.topic,
        level: params.level || 'Beginner',
        focus_mode: params.focus_mode || 'simple_explanation',
        api_key: params.api_key || undefined,
        provider: params.provider || 'auto'
      })
    });

    if (!res.ok) {
      let errorDetail: any = null;
      try {
        errorDetail = await res.json();
      } catch {
        errorDetail = { message: await res.text() };
      }
      const err = new Error(
        (errorDetail.detail && errorDetail.detail.message) ||
        errorDetail.detail ||
        errorDetail.message ||
        `Study pack generation failed (${res.status})`
      );
      (err as any).errorCode = errorDetail.detail?.error_code || 'STUDY_GEN_ERROR';
      throw err;
    }

    return res.json();
  },


  async startResearch(params: ResearchInputParams): Promise<ResearchRun> {
    // Format full query context with optional parameters
    let fullTopic = params.topic.trim();
    const additions: string[] = [];
    if (params.research_area && params.research_area !== 'All Areas') {
      additions.push(`Area: ${params.research_area}`);
    }
    if (params.publication_period && params.publication_period !== 'Any Time') {
      additions.push(`Period: ${params.publication_period}`);
    }
    if (params.research_questions && params.research_questions.trim()) {
      additions.push(`Focus: ${params.research_questions.trim()}`);
    }

    if (additions.length > 0) {
      fullTopic = `${fullTopic} (${additions.join('; ')})`;
    }

    const res = await fetch(`${API_BASE}/research/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: fullTopic,
        max_papers: params.max_papers || 5,
        require_approval: false, // Runs automatically through stages for hackathon demo
        run_in_background: true
      })
    });

    if (!res.ok) {
      const errorText = await res.text().catch(() => res.statusText);
      throw new Error(`Failed to start research (${res.status}): ${errorText}`);
    }
    return res.json();
  },

  async fetchRuns(): Promise<ResearchRun[]> {
    const res = await fetch(`${API_BASE}/research`);
    if (!res.ok) throw new Error(`Failed to fetch runs (${res.status})`);
    return res.json();
  },

  async fetchRun(runId: string): Promise<ResearchRun> {
    const res = await fetch(`${API_BASE}/research/${runId}`);
    if (!res.ok) throw new Error(`Failed to fetch run ${runId} (${res.status})`);
    return res.json();
  },

  async fetchPapers(runId: string): Promise<Paper[]> {
    const res = await fetch(`${API_BASE}/papers/run/${runId}`);
    if (!res.ok) throw new Error(`Failed to fetch papers for run ${runId} (${res.status})`);
    return res.json();
  },

  async fetchLogs(runId: string): Promise<ExecutionLogItem[]> {
    const res = await fetch(`${API_BASE}/logs/${runId}`);
    if (!res.ok) throw new Error(`Failed to fetch logs for run ${runId} (${res.status})`);
    return res.json();
  },

  async fetchDossier(runId: string): Promise<ResearchDossier> {
    const res = await fetch(`${API_BASE}/research/${runId}/dossier`);
    if (!res.ok) throw new Error(`Failed to fetch dossier for run ${runId} (${res.status})`);
    return res.json();
  },

  async fetchPaperAnalysis(paperId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/analysis/paper/${paperId}`);
    if (!res.ok) throw new Error(`Failed to fetch analysis for paper ${paperId} (${res.status})`);
    return res.json();
  },

  async abortRun(runId: string): Promise<any> {
    const res = await fetch(`${API_BASE}/research/abort`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ run_id: runId })
    });
    if (!res.ok) throw new Error(`Failed to abort run ${runId} (${res.status})`);
    return res.json();
  },

  connectSSE(runId: string, onEvent: (event: any) => void): EventSource {
    const eventSource = new EventSource(`${API_BASE}/logs/${runId}/stream`);
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onEvent(data);
      } catch (e) {
        console.error('Error parsing SSE event:', e);
      }
    };
    return eventSource;
  }
};
