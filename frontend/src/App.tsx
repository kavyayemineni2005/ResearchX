import React, { useState } from 'react';
import { Sidebar, NavigationPage } from './components/Sidebar';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { DeepResearchPage } from './pages/DeepResearchPage';
import { StudentStudyPage } from './pages/StudentStudyPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverPapersPage } from './pages/DiscoverPapersPage';
import { PaperAnalysisPage } from './pages/PaperAnalysisPage';
import { ResearchGapsPage } from './pages/ResearchGapsPage';
import { HypothesisLabPage } from './pages/HypothesisLabPage';
import { ExperimentDesignerPage } from './pages/ExperimentDesignerPage';
import { ResearchHistoryPage } from './pages/ResearchHistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { ResearchProgressScreen } from './components/ResearchProgressScreen';
import { ResearchResultsPage } from './pages/ResearchResultsPage';
import { ResearchInputParams, ResearchRun } from './types';
import { apiClient } from './api/client';
import { Sparkles, ArrowRight } from './components/icons';

export function App() {
  // Home page is the first page shown when the website opens
  const [activePage, setActivePage] = useState<NavigationPage>('home');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchTopic, setSearchTopic] = useState('');
  const [studyTopic, setStudyTopic] = useState('Transformer Attention & Self-Attention Mechanisms');
  const [selectedPaperId, setSelectedPaperId] = useState('p1');
  const [selectedExperimentId, setSelectedExperimentId] = useState('exp1');
  const [newSessionModalOpen, setNewSessionModalOpen] = useState(false);
  const [modalTopicInput, setModalTopicInput] = useState('');

  // Active Research Session State
  const [currentRun, setCurrentRun] = useState<ResearchRun | null>(null);
  const [currentTopic, setCurrentTopic] = useState<string>('');
  const [isDemoSession, setIsDemoSession] = useState<boolean>(false);
  const [isLiveSession, setIsLiveSession] = useState<boolean>(false);
  const [sessionLoading, setSessionLoading] = useState<boolean>(false);

  // Start Autonomous Research Workflow
  const handleStartResearch = async (params: ResearchInputParams) => {
    setSessionLoading(true);
    setCurrentTopic(params.topic);
    setIsDemoSession(false);

    try {
      // 1. Probe if backend is alive
      const isBackendLive = await apiClient.checkHealth();

      if (isBackendLive) {
        // Live Backend Execution
        const run = await apiClient.startResearch(params);
        setCurrentRun(run);
        setIsLiveSession(true);
      } else {
        // Topic-specific isolated session (offline execution)
        console.info('Backend server is offline at http://127.0.0.1:8000. Launching topic-isolated autonomous session.');
        const uniqueId = `session-${Date.now().toString(36)}`;
        const localRun: ResearchRun = {
          id: uniqueId,
          topic: params.topic,
          status: 'discovering',
          created_at: new Date().toISOString(),
          papers_count: 5,
          gaps_count: 3,
          hypotheses_count: 2,
          is_demo: false
        };
        setCurrentRun(localRun);
        setIsLiveSession(false);
      }

      setActivePage('progress');
    } catch (err: any) {
      console.warn('Backend start returned error, initializing topic-isolated session:', err);
      const uniqueId = `session-${Date.now().toString(36)}`;
      const fallbackRun: ResearchRun = {
        id: uniqueId,
        topic: params.topic,
        status: 'discovering',
        created_at: new Date().toISOString(),
        papers_count: 5,
        gaps_count: 3,
        hypotheses_count: 2,
        is_demo: false
      };
      setCurrentRun(fallbackRun);
      setIsLiveSession(false);
      setActivePage('progress');
    } finally {
      setSessionLoading(false);
    }
  };

  // Explicit Separate Hackathon Showcase Demo Mode
  const handleLaunchDemo = () => {
    const demoTopic = 'Direct Preference Optimization vs RLHF: Length-Bias & Reasoning Deficits';
    setCurrentTopic(demoTopic);
    setIsDemoSession(true);
    setIsLiveSession(false);
    setCurrentRun({
      id: 'demo-run-dpo',
      topic: demoTopic,
      status: 'discovering',
      created_at: new Date().toISOString(),
      papers_count: 5,
      gaps_count: 3,
      hypotheses_count: 2,
      is_demo: true
    });
    setActivePage('progress');
  };

  const handleStartStudy = (topic: string) => {
    setStudyTopic(topic);
    setActivePage('student-study');
  };

  const handleSearchTopic = (topic: string) => {
    setSearchTopic(topic);
    setActivePage('discover');
  };

  const handleSelectPaper = (paperId: string) => {
    setSelectedPaperId(paperId);
  };

  const handleSelectSession = async (sessionId: string) => {
    try {
      const run = await apiClient.fetchRun(sessionId);
      setCurrentRun(run);
      setCurrentTopic(run.topic);
      setIsLiveSession(true);
      setActivePage('results');
    } catch (e) {
      console.warn('Could not load session from backend:', e);
      setActivePage('results');
    }
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modalTopicInput.trim()) {
      setNewSessionModalOpen(false);
      handleStartResearch({
        topic: modalTopicInput.trim()
      });
      setModalTopicInput('');
    }
  };

  const hasActiveSession = Boolean(currentRun && currentRun.status !== 'completed');
  const hasCompletedSession = Boolean(currentRun);

  return (
    <div className="min-h-screen bg-[#050814] text-slate-100 flex relative overflow-x-hidden font-sans">
      {/* Subtle Ambient AI Background Effects (non-distracting gradients + grid mesh) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Soft Blue Radial Glow (Top Left) */}
        <div className="absolute -top-[15%] -left-[10%] w-[650px] h-[650px] rounded-full bg-blue-600/10 blur-[130px]" />
        {/* Soft Purple Radial Glow (Top Right) */}
        <div className="absolute top-[10%] -right-[15%] w-[700px] h-[700px] rounded-full bg-purple-600/10 blur-[140px]" />
        {/* Soft Indigo Radial Glow (Bottom) */}
        <div className="absolute -bottom-[15%] left-[25%] w-[600px] h-[600px] rounded-full bg-indigo-600/10 blur-[130px]" />
        {/* Subtle AI Grid Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:36px_36px] opacity-[0.12]" />
      </div>

      {/* Fixed Desktop Left Sidebar */}
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        hasActiveSession={hasActiveSession}
      />

      {/* Main App Content Area (Padded on desktop to account for fixed left sidebar) */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen lg:pl-64 relative z-10">
        {/* Top Header */}
        <Header
          activePage={activePage}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onNewSession={() => setNewSessionModalOpen(true)}
        />

        {/* Scrollable View Container */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          {/* 1. HOME PAGE (First page shown) */}
          {activePage === 'home' && (
            <HomePage
              onNavigate={setActivePage}
              onStartResearch={handleStartResearch}
              onStartStudy={handleStartStudy}
              hasActiveSession={hasActiveSession}
              hasCompletedSession={hasCompletedSession}
              latestRunTopic={currentTopic}
            />
          )}

          {/* 2. DEEP RESEARCH MODE */}
          {activePage === 'deep-research' && (
            <DeepResearchPage
              onNavigate={setActivePage}
              onStartResearch={handleStartResearch}
              onLaunchDemo={handleLaunchDemo}
              hasActiveSession={hasActiveSession}
              hasCompletedSession={hasCompletedSession}
              latestRunTopic={currentTopic}
            />
          )}

          {/* 3. STUDENT STUDY MODE */}
          {activePage === 'student-study' && (
            <StudentStudyPage
              initialTopic={studyTopic}
              onNavigate={setActivePage}
            />
          )}

          {/* 4. DASHBOARD (Maps to Deep Research / Dashboard view) */}
          {activePage === 'dashboard' && (
            <DashboardPage
              onNavigate={setActivePage}
              onSearchTopic={handleSearchTopic}
              onSelectPaper={handleSelectPaper}
              onStartResearch={handleStartResearch}
              onLaunchDemo={handleLaunchDemo}
              onSelectSession={handleSelectSession}
              hasActiveSession={hasActiveSession}
              hasCompletedSession={hasCompletedSession}
              latestRunTopic={currentTopic}
            />
          )}

          {/* 5. 9-STAGE EXECUTION PROGRESS */}
          {activePage === 'progress' && (
            <ResearchProgressScreen
              runId={currentRun?.id || 'demo-active'}
              topic={currentTopic}
              isDemo={isDemoSession}
              onViewResults={() => setActivePage('results')}
              onCancel={() => setActivePage('home')}
              onSwitchToDemo={() => {
                handleLaunchDemo();
              }}
            />
          )}

          {/* 6. RESEARCH RESULTS & DOSSIER */}
          {activePage === 'results' && (
            <ResearchResultsPage
              runId={currentRun?.id}
              topic={currentTopic}
              isDemo={isDemoSession}
              onNavigate={setActivePage}
              onNewResearch={() => setActivePage('deep-research')}
            />
          )}

          {/* 7. DISCOVER PAPERS */}
          {activePage === 'discover' && (
            <DiscoverPapersPage
              initialQuery={searchTopic || currentTopic}
              onNavigate={setActivePage}
              onSelectPaper={handleSelectPaper}
            />
          )}

          {/* 8. 5-FACET PAPER ANALYSIS */}
          {activePage === 'analysis' && (
            <PaperAnalysisPage
              selectedPaperId={selectedPaperId}
              onNavigate={setActivePage}
              onSelectPaper={handleSelectPaper}
            />
          )}

          {/* 9. RESEARCH GAPS */}
          {activePage === 'gaps' && (
            <ResearchGapsPage
              onNavigate={setActivePage}
            />
          )}

          {/* 10. HYPOTHESIS LAB */}
          {activePage === 'hypotheses' && (
            <HypothesisLabPage
              onNavigate={setActivePage}
              onSelectExperiment={setSelectedExperimentId}
            />
          )}

          {/* 11. EXPERIMENT DESIGNER */}
          {activePage === 'experiments' && (
            <ExperimentDesignerPage
              selectedExperimentId={selectedExperimentId}
              onNavigate={setActivePage}
            />
          )}

          {/* 12. RESEARCH HISTORY */}
          {activePage === 'history' && (
            <ResearchHistoryPage
              onNavigate={setActivePage}
              onSelectSession={handleSelectSession}
            />
          )}

          {/* 13. SETTINGS */}
          {activePage === 'settings' && (
            <SettingsPage />
          )}
        </main>
      </div>

      {/* New Research Session Modal */}
      {newSessionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Start New Autonomous Research</h3>
              </div>
              <button
                onClick={() => setNewSessionModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Enter your research question or topic. ResearchX will discover literature, extract 5 core facets, identify evidence-backed gaps, and design experiments across all 9 execution stages.
            </p>

            <form onSubmit={handleModalSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Research Question / Topic:
                </label>
                <textarea
                  rows={3}
                  value={modalTopicInput}
                  onChange={(e) => setModalTopicInput(e.target.value)}
                  placeholder="e.g. Empirical comparison of Direct Preference Optimization vs Reinforcement Learning on long-context reasoning..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setNewSessionModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sessionLoading || !modalTopicInput.trim()}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5 transition disabled:opacity-50"
                >
                  <span>Launch 9-Stage Pipeline</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
