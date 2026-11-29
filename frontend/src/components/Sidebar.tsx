import React from 'react';
import {
  Home,
  Brain,
  GraduationCap,
  Search,
  FileText,
  Target,
  Lightbulb,
  FlaskConical,
  History,
  Settings as SettingsIcon,
  Sparkles,
  Microscope,
  ShieldCheck
} from './icons';

export type NavigationPage = 
  | 'home'
  | 'deep-research'
  | 'student-study'
  | 'discover'
  | 'hypotheses'
  | 'experiments'
  | 'history'
  | 'settings'
  | 'dashboard'
  | 'progress'
  | 'results'
  | 'analysis'
  | 'gaps';

interface SidebarProps {
  activePage: NavigationPage;
  onSelectPage: (page: NavigationPage) => void;
  isOpen?: boolean;
  onClose?: () => void;
  hasActiveSession?: boolean;
}

interface NavItem {
  id: NavigationPage;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  isOpen = true,
  onClose,
  hasActiveSession = false
}) => {
  const navItems: NavItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <Home className="w-5 h-5" />
    },
    {
      id: 'deep-research',
      label: 'Deep Research',
      icon: <Brain className="w-5 h-5" />,
      badge: hasActiveSession ? 'Running' : 'Autonomous',
      badgeColor: hasActiveSession ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500 animate-pulse' : 'bg-indigo-950 text-indigo-300 border-indigo-700/60'
    },
    {
      id: 'student-study',
      label: 'Student Study',
      icon: <GraduationCap className="w-5 h-5" />,
      badge: 'AI Tutor',
      badgeColor: 'bg-purple-950 text-purple-300 border-purple-700/60'
    },
    {
      id: 'discover',
      label: 'Discover Papers',
      icon: <Search className="w-5 h-5" />,
      badge: 'arXiv + S2',
      badgeColor: 'bg-indigo-900/60 text-indigo-300 border-indigo-700/50'
    },
    {
      id: 'hypotheses',
      label: 'Hypothesis Lab',
      icon: <Lightbulb className="w-5 h-5" />
    },
    {
      id: 'experiments',
      label: 'Experiment Designer',
      icon: <FlaskConical className="w-5 h-5" />
    },
    {
      id: 'history',
      label: 'Research History',
      icon: <History className="w-5 h-5" />
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <SettingsIcon className="w-5 h-5" />
    }
  ];

  return (
    <aside
      className={`fixed lg:fixed top-0 left-0 z-40 h-full w-64 bg-[#060a17]/95 border-r border-slate-800/80 backdrop-blur-xl flex flex-col transition-transform duration-300 ease-in-out shadow-2xl ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      {/* ResearchX Brand Header */}
      <div className="p-5 border-b border-slate-800/70 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onSelectPage('home')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-600 to-blue-600 p-[1px] shadow-lg shadow-indigo-500/25">
            <div className="w-full h-full bg-[#0a0f24] rounded-xl flex items-center justify-center">
              <Microscope className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-100 to-slate-200">
                Research<span className="text-indigo-400">X</span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded">
                AI
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Research & Study Companion</p>
          </div>
        </div>
      </div>


      {/* Navigation List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Autonomous Research
        </div>

        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelectPage(item.id);
                if (onClose) onClose();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600/20 via-purple-600/15 to-transparent text-white border-l-4 border-indigo-500 shadow-sm shadow-indigo-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span
                  className={`${
                    isActive
                      ? 'text-indigo-400'
                      : 'text-slate-400 group-hover:text-slate-300'
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Autonomous System Status Footer */}
      <div className="p-3.5 m-3 rounded-xl bg-slate-900/80 border border-slate-800/80">
        <div className="flex items-center space-x-2 text-xs">
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
          <span className="font-semibold text-slate-200">Synthesis Engine Ready</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">
          Grounded citations only. Zero hallucinated sources.
        </p>
        <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
          <span>Agentware Track 3</span>
          <span className="text-indigo-400 font-mono">v1.0-demo</span>
        </div>
      </div>
    </aside>
  );
};
