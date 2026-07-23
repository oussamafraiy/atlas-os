'use client';

import { useState, useRef, useEffect, memo } from 'react';
import dynamic from 'next/dynamic';
import { Menu } from 'lucide-react';
import { AtlasSidebar } from '@/components/atlas-sidebar';
import { AtlasTopbar } from '@/components/atlas-topbar';
import { CommandPalette } from '@/components/command-palette';
import { NotificationPanel } from '@/components/notification-panel';
import { useAtlas } from '@/store/atlas-store';
import { useAuthStore } from '@/store/auth-store';
import { useProjectStore } from '@/store/project-store';
import { useRoadmapStore } from '@/store/roadmap-store';
import { useKnowledgeGraphStore } from '@/store/knowledge-graph-store';
import { useFocusStore } from '@/store/focus-store';
import { useDashboardStore } from '@/store/dashboard-store';
import { useSettingsStore } from '@/store/settings-store';
import { useActivityStore } from '@/store/activity-store';
import { useOnboardingStore } from '@/store/onboarding-store';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { persistAllStores } from '@/lib/intelligence/storage';
import { trackEvent } from '@/lib/analytics';

const Dashboard = dynamic(() => import('@/features/dashboard/page'));
const GoalsScreen = dynamic(() => import('@/features/goals/page'));
const RoadmapScreen = dynamic(() => import('@/features/roadmap/page'));
const SkillsScreen = dynamic(() => import('@/features/skills/page'));
const TasksScreen = dynamic(() => import('@/features/tasks/page'));
const CalendarScreen = dynamic(() => import('@/features/calendar/page'));
const SecondBrain = dynamic(() => import('@/features/brain/page'));
const KnowledgeGraph = dynamic(() => import('@/features/knowledge/page'));
const DatabaseScreen = dynamic(() => import('@/features/database/page'));
const Business = dynamic(() => import('@/features/business/page'));
const Automation = dynamic(() => import('@/features/automation/page'));
const Analytics = dynamic(() => import('@/features/analytics/page'));
const FocusScreen = dynamic(() => import('@/features/focus/page'));
const Settings = dynamic(() => import('@/features/settings/page'));
const AuthScreen = dynamic(() => import('@/features/auth/page'));
const Onboarding = dynamic(() => import('@/features/onboarding/page'));
const Changelog = dynamic(() => import('@/features/changelog/page'));
const Feedback = dynamic(() => import('@/features/feedback/page'));

const LOADING = (
  <div className="flex-1 flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="w-8 h-8 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c5cfc, #5b8af7)', animation: 'pulse-glow 1s infinite' }}>
        <div className="w-4 h-4 rounded-lg bg-white/30" />
      </div>
      <div className="space-y-2 text-center">
        <div className="h-3 w-24 rounded-full animate-shimmer" />
        <div className="h-2 w-32 rounded-full animate-shimmer mx-auto" style={{ animationDelay: '0.2s' }} />
      </div>
    </div>
  </div>
);

const ScreenRouter = memo(function ScreenRouter() {
  const { currentScreen } = useAtlas();
  const [prevScreen, setPrevScreen] = useState(currentScreen);
  const [animClass, setAnimClass] = useState('');

  useEffect(() => {
    if (currentScreen !== prevScreen) {
      setAnimClass('animate-fade-in-up');
      setPrevScreen(currentScreen);
      const t = setTimeout(() => setAnimClass(''), 300);
      return () => clearTimeout(t);
    }
  }, [currentScreen, prevScreen]);

  const wrap = (el: React.ReactNode) => <div className={`flex-1 flex flex-col overflow-hidden ${animClass}`}>{el}</div>;

  switch (currentScreen) {
    case 'dashboard': return wrap(<Dashboard />);
    case 'goals': return wrap(<GoalsScreen />);
    case 'roadmap': return wrap(<RoadmapScreen />);
    case 'skills': return wrap(<SkillsScreen />);
    case 'tasks': return wrap(<TasksScreen />);
    case 'calendar': return wrap(<CalendarScreen />);
    case 'brain': return wrap(<SecondBrain />);
    case 'knowledge': return wrap(<KnowledgeGraph />);
    case 'database': return wrap(<DatabaseScreen />);
    case 'business': return wrap(<Business />);
    case 'automation': return wrap(<Automation />);
    case 'analytics': return wrap(<Analytics />);
    case 'focus': return wrap(<FocusScreen />);
    case 'settings': return wrap(<Settings />);
    case 'auth': return wrap(<AuthScreen />);
    case 'onboarding': return wrap(<Onboarding />);
    case 'changelog': return wrap(<Changelog />);
    case 'feedback': return wrap(<Feedback />);
    default: return wrap(<Dashboard />);
  }
});

export function DashboardShell() {
  const { isAuthenticated, initialized, initialize } = useAuthStore();
  const { sidebarOpen, setSidebarOpen, navigate, notifOpen, setNotifOpen } = useAtlas();
  const projectStore = useProjectStore;
  const roadmapStore = useRoadmapStore;
  const kgStore = useKnowledgeGraphStore;
  const focusStore = useFocusStore;
  const dashboardStore = useDashboardStore;
  const settingsStore = useSettingsStore;
  const activityStore = useActivityStore;
  const [cmdOpen, setCmdOpen] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const topbarRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const accentColor = useAtlas(s => s.accentColor);
  const currentScreen = useAtlas(s => s.currentScreen);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!initialized || !isAuthenticated || initializedRef.current) return;
    initializedRef.current = true;
    const loadAll = async () => {
      const { data: { user } } = await (await import('@/lib/supabase/client')).supabase.auth.getUser();
      if (!user) return;
      userIdRef.current = user.id;
      await Promise.all([
        projectStore.getState().load(user.id),
        roadmapStore.getState().load(user.id),
        kgStore.getState().load(user.id),
        focusStore.getState().load(user.id),
        dashboardStore.getState().load(user.id),
        settingsStore.getState().load(user.id),
        activityStore.getState().load(user.id),
      ]);
      projectStore.getState().getRealtimeChannel(user.id);
      roadmapStore.getState().getRealtimeChannel(user.id);
      kgStore.getState().getRealtimeChannel(user.id);
      setDataLoaded(true);
      trackEvent('user_login');
    };
    loadAll();
  }, [initialized, isAuthenticated, projectStore, roadmapStore, kgStore, focusStore, dashboardStore, settingsStore, activityStore]);

  const prevCompletedRef = useRef(false);
  useEffect(() => {
    if (!dataLoaded) return;
    const onboarding = useOnboardingStore.getState();
    if (!onboarding.completed) {
      navigate('onboarding');
    } else if (currentScreen === 'onboarding') {
      navigate('dashboard');
    }
    prevCompletedRef.current = onboarding.completed;
  }, [dataLoaded, navigate, currentScreen]);

  useEffect(() => {
    const unsub = useOnboardingStore.subscribe(() => {
      const state = useOnboardingStore.getState();
      if (state.completed && !prevCompletedRef.current && currentScreen === 'onboarding') {
        navigate('dashboard');
      }
      prevCompletedRef.current = state.completed;
    });
    return () => unsub();
  }, [currentScreen, navigate]);

  useEffect(() => {
    if (!dataLoaded) return;
    const interval = setInterval(() => {
      const { projects, tasks } = projectStore.getState();
      const { skills, phases } = roadmapStore.getState();
      const { activities, notes, goals } = useAtlas.getState();
      persistAllStores({ projects, tasks, skills, phases, activities, notes, goals });
    }, 30_000);
    return () => clearInterval(interval);
  }, [dataLoaded, projectStore, roadmapStore, kgStore]);

  useEffect(() => {
    if (dataLoaded && currentScreen) {
      trackEvent('navigate_to', { screen: currentScreen });
    }
  }, [currentScreen, dataLoaded]);

  useKeyboardShortcuts([
    { key: 'k', meta: true, handler: () => setCmdOpen(o => !o) },
    { key: 'k', ctrl: true, handler: () => setCmdOpen(o => !o) },
    { key: 'n', meta: true, handler: () => { navigate('brain'); }, ignoreInputs: true },
    { key: 't', meta: true, handler: () => { navigate('tasks'); }, ignoreInputs: true },
    { key: 'Escape', handler: () => { setCmdOpen(false); setNotifOpen(false); } },
    { key: 'f', meta: true, handler: () => { navigate('focus'); }, ignoreInputs: true },
  ]);

  if (!initialized) return LOADING;
  if (!isAuthenticated) return <AuthScreen />;

  return (
    <div className="flex h-screen overflow-hidden mesh-bg"
      style={{ '--accent-hex': accentColor } as React.CSSProperties}>
      {sidebarOpen && (
        <div className="hidden md:block">
          <AtlasSidebar />
        </div>
      )}
      <button onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed bottom-4 left-4 z-40 md:hidden w-10 h-10 rounded-xl flex items-center justify-center glass-elevated"
        style={{ color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <Menu size={16} />
      </button>
      <div className="flex-1 flex flex-col overflow-hidden">
        <div ref={topbarRef} className="relative">
          <AtlasTopbar />
          <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
        </div>
        {dataLoaded ? <ScreenRouter /> : LOADING}
      </div>
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
