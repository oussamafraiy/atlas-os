import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { UserProfile, NotificationSettings, IntegrationConnection, FocusSettings } from '@/types';

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  email: '',
  bio: '',
  role: '',
};

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  email: true, taskReminders: true, goalAlerts: true,
  focusComplete: false, weeklyDigest: true, marketing: false,
};

const DEFAULT_INTEGRATIONS: IntegrationConnection[] = [
  { name: 'GitHub', description: 'Sync tasks with GitHub issues', connected: false, color: '#fff' },
  { name: 'Slack', description: 'Receive notifications in Slack', connected: false, color: '#4a154b' },
  { name: 'Google Calendar', description: 'Two-way calendar sync', connected: false, color: '#4285f4' },
  { name: 'Notion', description: 'Sync notes with Notion', connected: false, color: '#fff' },
  { name: 'Discord', description: 'Focus mode status', connected: false, color: '#5865f2' },
];

const DEFAULT_FOCUS_DEFAULTS: FocusSettings = {
  pomodoro: 25, breakDuration: 5, longBreak: 15,
  sessions: 4, autoStart: false, soundEnabled: true,
  soundTrack: 'brian-eno-music-for-airports',
};

const ACCENT_COLORS = [
  { name: 'Purple', value: '#7c5cfc' },
  { name: 'Blue', value: '#5b8af7' },
  { name: 'Green', value: '#3ecf8e' },
  { name: 'Orange', value: '#f5a623' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
];

interface SettingsState {
  profile: UserProfile;
  accentColor: string;
  fontSize: 'small' | 'medium' | 'large';
  notifications: NotificationSettings;
  integrations: IntegrationConnection[];
  focusDefaults: FocusSettings;
  accentColors: typeof ACCENT_COLORS;
  loading: boolean;

  load: (userId: string) => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  setAccentColor: (color: string) => Promise<void>;
  setFontSize: (size: 'small' | 'medium' | 'large') => Promise<void>;
  updateNotifications: (key: keyof NotificationSettings, value: boolean) => Promise<void>;
  toggleIntegration: (name: string) => Promise<void>;
  updateFocusDefaults: (updates: Partial<FocusSettings>) => Promise<void>;
  saveSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  profile: DEFAULT_PROFILE,
  accentColor: '#7c5cfc',
  fontSize: 'medium',
  notifications: DEFAULT_NOTIFICATIONS,
  integrations: DEFAULT_INTEGRATIONS,
  focusDefaults: DEFAULT_FOCUS_DEFAULTS,
  accentColors: ACCENT_COLORS,
  loading: false,

  load: async (userId) => {
    set({ loading: true });
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single();
    const { data: settingsRow } = await supabase.from('user_settings').select('*').eq('user_id', userId).single();
    if (profile) {
      set({ profile: { name: profile.name, email: profile.email, bio: profile.role, role: profile.role } });
    }
    if (settingsRow?.settings) {
      const s = settingsRow.settings;
      set({
        accentColor: s.accentColor || '#7c5cfc',
        fontSize: s.fontSize || 'medium',
        notifications: { ...DEFAULT_NOTIFICATIONS, ...s.notifications },
        integrations: DEFAULT_INTEGRATIONS.map(i => ({ ...i, connected: s.integrations?.[i.name] || false })),
        focusDefaults: { ...DEFAULT_FOCUS_DEFAULTS, ...s.focusDefaults },
      });
    }
    set({ loading: false });
  },

  saveSettings: async () => {
    const { accentColor, fontSize, notifications, integrations, focusDefaults } = get();
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const settings = {
      accentColor, fontSize, notifications,
      integrations: Object.fromEntries(integrations.map(i => [i.name, i.connected])),
      focusDefaults,
    };
    await supabase.from('user_settings').upsert({
      user_id: user.id, settings, updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
  },

  updateProfile: async (updates) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    await supabase.from('profiles').update({
      name: updates.name, email: updates.email, role: updates.role,
    }).eq('id', user.id);
    set((state) => ({ profile: { ...state.profile, ...updates } }));
  },

  setAccentColor: async (color) => {
    set({ accentColor: color });
    get().saveSettings();
  },

  setFontSize: async (size) => {
    set({ fontSize: size });
    get().saveSettings();
  },

  updateNotifications: async (key, value) => {
    set((state) => ({ notifications: { ...state.notifications, [key]: value } }));
    get().saveSettings();
  },

  toggleIntegration: async (name) => {
    set((state) => ({
      integrations: state.integrations.map(i => i.name === name ? { ...i, connected: !i.connected } : i),
    }));
    get().saveSettings();
  },

  updateFocusDefaults: async (updates) => {
    set((state) => ({ focusDefaults: { ...state.focusDefaults, ...updates } }));
    get().saveSettings();
  },
}));
