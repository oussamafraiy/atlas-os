'use client';

import { useState } from 'react';
import {
  User, Palette, Bell, Timer, Link, Shield, LogOut, Trash2,
  ChevronRight, Key, Smartphone, Globe, Moon, Brain, Download, Upload,
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useSettingsStore } from '@/store/settings-store';
import { useActivityStore } from '@/store/activity-store';
import { useAIStore } from '@/store/ai-store';
import { Card, SectionLabel, Toggle, Btn, Input } from '@/components/atlas-ui';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: <User size={14} />, color: '#7c5cfc' },
  { id: 'appearance', label: 'Appearance', icon: <Palette size={14} />, color: '#5b8af7' },
  { id: 'notifications', label: 'Notifications', icon: <Bell size={14} />, color: '#3ecf8e' },
  { id: 'focus', label: 'Focus', icon: <Timer size={14} />, color: '#f5a623' },
  { id: 'ai', label: 'Atlas AI', icon: <Brain size={14} />, color: '#06b6d4' },
  { id: 'integrations', label: 'Integrations', icon: <Link size={14} />, color: '#ec4899' },
  { id: 'backup', label: 'Backup', icon: <Download size={14} />, color: '#3ecf8e' },
  { id: 'account', label: 'Account', icon: <Shield size={14} />, color: '#ef4444' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

const ACCENTS = [
  { name: 'Purple', value: '#7c5cfc' },
  { name: 'Blue', value: '#5b8af7' },
  { name: 'Green', value: '#3ecf8e' },
  { name: 'Orange', value: '#f5a623' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Cyan', value: '#06b6d4' },
];

const INTEGRATIONS = [
  { name: 'GitHub', desc: 'Sync tasks with GitHub issues', connected: true, color: '#fff' },
  { name: 'Slack', desc: 'Receive notifications in Slack', connected: false, color: '#4a154b' },
  { name: 'Google Calendar', desc: 'Two-way calendar sync', connected: true, color: '#4285f4' },
  { name: 'Notion', desc: 'Sync notes with Notion', connected: false, color: '#fff' },
  { name: 'Discord', desc: 'Focus mode status', connected: false, color: '#5865f2' },
];

export default function Settings() {
  const { user, logout } = useAuthStore();
  const { accentColor, setAccentColor } = useSettingsStore();
  const [activeSection, setActiveSection] = useState<SectionId>('profile');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState('AI Security Researcher & full-stack engineer building the future of productivity.');
  const [notifications, setNotifications] = useState({
    email: true, taskReminders: true, goalAlerts: true, focusComplete: false, weeklyDigest: true, marketing: false,
  });
  const [focusDefaults, setFocusDefaults] = useState({ pomodoro: 25, break: 5, longBreak: 15, sessions: 4, autoStart: false });
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const toggleNotif = (key: keyof typeof notifications) => setNotifications(p => ({ ...p, [key]: !p[key] }));
  const updateFocus = (key: keyof typeof focusDefaults, val: number | boolean) => setFocusDefaults(p => ({ ...p, [key]: val }));

  return (
    <div className="flex-1 overflow-y-auto p-5 flex gap-5">
      <div className="w-52 shrink-0 space-y-1 sticky top-0 self-start">
        {SECTIONS.map(s => (
          <button key={s.id} onClick={() => setActiveSection(s.id)}
            className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
            style={{ background: activeSection === s.id ? `${s.color}15` : 'transparent', color: activeSection === s.id ? s.color : 'var(--text-secondary)' }}>
            {s.icon}
            <span className="flex-1 text-left">{s.label}</span>
            <ChevronRight size={14} style={{ opacity: activeSection === s.id ? 1 : 0.3 }} />
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-5 max-w-2xl">
        {activeSection === 'profile' && (
          <>
            <Card>
              <SectionLabel>Profile</SectionLabel>
              <div className="flex items-center gap-4 mt-4 mb-6">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-lg font-bold"
                  style={{ background: 'linear-gradient(135deg, #7c5cfc, #5b8af7)', color: '#fff' }}>
                  {name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{email}</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
                  <Input value={name} onChange={setName} placeholder="Your name" className="mt-1" />
                </div>
                <div>
                  <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Email</label>
                  <Input value={email} onChange={setEmail} placeholder="you@atlas.os" type="email" className="mt-1" />
                </div>
                <div>
                  <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Bio</label>
                  <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Tell us about yourself"
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none mt-1 resize-none"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} rows={3} />
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <Btn onClick={() => useActivityStore.getState().addActivity('project', 'Updated profile settings')}>Save Changes</Btn>
              </div>
            </Card>
            <Card>
              <SectionLabel>Activity</SectionLabel>
              <div className="grid grid-cols-3 gap-4 mt-4">
                {[
                  { label: 'Tasks Completed', value: '847', color: '#3ecf8e' },
                  { label: 'Focus Hours', value: '328', color: '#7c5cfc' },
                  { label: 'Notes Created', value: '156', color: '#5b8af7' },
                ].map(s => (
                  <div key={s.label} className="text-center p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <p className="text-2xl font-bold mono" style={{ color: s.color }}>{s.value}</p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </Card>
          </>
        )}

        {activeSection === 'appearance' && (
          <Card>
            <SectionLabel>Appearance</SectionLabel>
            <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-tertiary)' }}>Customize how Atlas OS looks and feels.</p>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <Moon size={14} style={{ color: 'var(--text-secondary)' }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Dark Mode</p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Always on — the way it should be</p>
                  </div>
                </div>
                <div className="px-3 py-1 rounded-full text-xs" style={{ background: 'rgba(124,92,252,0.15)', color: '#7c5cfc' }}>Locked</div>
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Accent Color</p>
                <div className="flex gap-2">
                  {ACCENTS.map(a => (
                    <button key={a.value} onClick={() => setAccentColor(a.value)}
                      className="w-8 h-8 rounded-xl transition-all"
                      style={{ background: a.value, border: a.value === accentColor ? '2px solid rgba(255,255,255,0.5)' : '2px solid transparent', boxShadow: a.value === accentColor ? `0 0 12px ${a.value}60` : 'none' }} />
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Font Size</p>
                <div className="flex items-center gap-2 p-1 rounded-xl w-fit" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  {['Small', 'Medium', 'Large'].map(s => (
                    <button key={s} className="px-3 py-1.5 rounded-lg text-xs transition-all"
                      style={{ background: s === 'Medium' ? 'rgba(124,92,252,0.2)' : 'transparent', color: s === 'Medium' ? '#c4b5fd' : 'var(--text-secondary)' }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        )}

        {activeSection === 'notifications' && (
          <Card>
            <SectionLabel>Notifications</SectionLabel>
            <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-tertiary)' }}>Control which notifications you receive.</p>
            <div className="space-y-3">
              {(Object.keys(notifications) as Array<keyof typeof notifications>).map(key => (
                <div key={key} className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm font-medium capitalize" style={{ color: 'var(--text-primary)' }}>
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {key === 'email' && 'Receive email notifications'}
                      {key === 'taskReminders' && 'Get reminded about upcoming tasks'}
                      {key === 'goalAlerts' && 'Stay on track with goal milestones'}
                      {key === 'focusComplete' && 'Celebrate when focus sessions end'}
                      {key === 'weeklyDigest' && 'Weekly summary of your progress'}
                      {key === 'marketing' && 'Product updates and tips'}
                    </p>
                  </div>
                  <Toggle on={notifications[key]} onChange={() => toggleNotif(key)} />
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeSection === 'focus' && (
          <Card>
            <SectionLabel>Focus Settings</SectionLabel>
            <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-tertiary)' }}>Configure your Pomododo defaults.</p>
            <div className="space-y-4">
              {([
                { key: 'pomodoro', label: 'Focus Duration', unit: 'min', value: focusDefaults.pomodoro },
                { key: 'break', label: 'Short Break', unit: 'min', value: focusDefaults.break },
                { key: 'longBreak', label: 'Long Break', unit: 'min', value: focusDefaults.longBreak },
                { key: 'sessions', label: 'Sessions before Long Break', unit: '', value: focusDefaults.sessions },
              ] as const).map(({ key, label, unit, value }) => (
                <div key={key} className="flex items-center justify-between">
                  <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{label}</p>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateFocus(key, Math.max(1, Number(value) - 1))}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                      style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>−</button>
                    <span className="w-10 text-center text-sm font-medium mono" style={{ color: 'var(--text-primary)' }}>{value}{unit}</span>
                    <button onClick={() => updateFocus(key, Number(value) + 1)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                      style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>+</button>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-sm" style={{ color: 'var(--text-primary)' }}>Auto-start Breaks</p>
                <Toggle on={focusDefaults.autoStart} onChange={() => updateFocus('autoStart', !focusDefaults.autoStart)} />
              </div>
            </div>
          </Card>
        )}

        {activeSection === 'ai' && <AISettings />}

        {activeSection === 'integrations' && (
          <Card>
            <SectionLabel>Integrations</SectionLabel>
            <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-tertiary)' }}>Connect your tools to extend Atlas OS.</p>
            <div className="space-y-2">
              {integrations.map(int => (
                <div key={int.name} className="flex items-center justify-between p-3 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs"
                      style={{ background: `${int.color}20`, color: int.color }}>
                      {int.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{int.name}</p>
                      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{int.desc}</p>
                    </div>
                  </div>
                  <Btn variant={int.connected ? 'primary' : 'secondary'} size="sm" onClick={() => setIntegrations(integrations.map(i => i.name === int.name ? { ...i, connected: !i.connected } : i))}>
                    {int.connected ? 'Connected' : 'Connect'}
                  </Btn>
                </div>
              ))}
            </div>
          </Card>
        )}

        {activeSection === 'backup' && (
          <Card>
            <SectionLabel>Backup & Restore</SectionLabel>
            <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-tertiary)' }}>
              Export your entire Atlas OS data or restore from a previous backup.
              This includes all tasks, notes, knowledge graphs, goals, roadmaps, projects, and workflows.
            </p>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(62,207,142,0.12)' }}>
                    <Download size={16} style={{ color: '#3ecf8e' }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Export All Data</p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Download a JSON backup of everything</p>
                  </div>
                </div>
                <Btn onClick={async () => {
                  const { downloadBackup } = await import('@/lib/backup');
                  downloadBackup();
                }}>Export</Btn>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(245,166,35,0.12)' }}>
                    <Upload size={16} style={{ color: '#f5a623' }} />
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Import Data</p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Restore from a previous backup file</p>
                  </div>
                </div>
                <label className="cursor-pointer">
                  <input type="file" accept=".json" className="hidden" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const text = await file.text();
                      const { parseBackup } = await import('@/lib/backup');
                      const backup = parseBackup(text);
                      if (backup) {
                        const { toast } = await import('@/hooks/use-toast');
                        toast({ title: 'Backup loaded', description: `Version ${backup.version} from ${backup.exportedAt.slice(0, 10)}` });
                      }
                    } catch { }
                    e.target.value = '';
                  }} />
                  <span className="px-4 py-2 rounded-xl text-xs font-medium" style={{ background: 'rgba(245,166,35,0.12)', color: '#f5a623' }}>Import</span>
                </label>
              </div>
            </div>
          </Card>
        )}

        {activeSection === 'account' && (
          <>
            <Card>
              <SectionLabel>Security</SectionLabel>
              <div className="space-y-3 mt-4">
                {[
                  { icon: <Key size={14} />, label: 'Change Password', desc: 'Update your account password' },
                  { icon: <Smartphone size={14} />, label: 'Two-Factor Auth', desc: 'Add an extra layer of security' },
                  { icon: <Globe size={14} />, label: 'Active Sessions', desc: 'Manage where you are logged in' },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between p-3 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                        {s.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{s.label}</p>
                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{s.desc}</p>
                      </div>
                    </div>
                    <ChevronRight size={14} style={{ color: 'var(--text-tertiary)' }} />
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <SectionLabel>Actions</SectionLabel>
              <div className="space-y-2 mt-4">
                <button onClick={logout}
                  className="flex items-center gap-3 w-full p-3 rounded-xl transition-all"
                  style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}>
                  <LogOut size={14} />
                  <span className="text-sm font-medium">Sign Out</span>
                </button>
                <button onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center gap-3 w-full p-3 rounded-xl transition-all"
                  style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}>
                  <Trash2 size={14} />
                  <span className="text-sm font-medium">Delete Account</span>
                </button>
              </div>
            </Card>
            {showDeleteConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
                <div className="glass-elevated rounded-2xl p-6 max-w-sm w-full animate-fade-in-up" style={{ border: '1px solid rgba(239,68,68,0.3)' }}>
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>Delete Account?</h3>
                  <p className="text-xs mb-4" style={{ color: 'var(--text-tertiary)' }}>This action is permanent and cannot be undone. All your data will be wiped.</p>
                  <div className="flex gap-2 justify-end">
                    <Btn variant="secondary" onClick={() => setShowDeleteConfirm(false)}>Cancel</Btn>
                    <Btn variant="danger" onClick={() => { setShowDeleteConfirm(false); logout(); }}>Delete Forever</Btn>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function AISettings() {
  const aiConfig = useAIStore(s => s.config);
  const configured = useAIStore(s => s.configured);
  const { setProvider, setApiKey, setBaseUrl, setModel } = useAIStore();

  return (
    <Card>
      <SectionLabel>Atlas AI</SectionLabel>
      <p className="text-xs mt-1 mb-4" style={{ color: 'var(--text-tertiary)' }}>
        Configure AI provider for all AI features across Atlas OS.
      </p>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Provider</label>
          <div className="flex gap-2">
            {(['openai', 'gemini', 'claude', 'ollama'] as const).map(p => (
              <button key={p} onClick={() => setProvider(p)}
                className="px-3 py-2 rounded-xl text-xs capitalize transition-all"
                style={{
                  background: aiConfig.provider === p ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.04)',
                  border: `1px solid ${aiConfig.provider === p ? 'rgba(6,182,212,0.3)' : 'rgba(255,255,255,0.08)'}`,
                  color: aiConfig.provider === p ? '#06b6d4' : 'var(--text-secondary)',
                }}>{p}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>API Key</label>
          <Input type="password" value={aiConfig.apiKey}
            onChange={v => setApiKey(v)}
            placeholder="sk-..." className="mt-1" />
        </div>

        <div>
          <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Base URL</label>
          <Input value={aiConfig.baseUrl}
            onChange={v => setBaseUrl(v)}
            placeholder="https://api.openai.com/v1" className="mt-1" />
        </div>

        <div>
          <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Model</label>
          <Input value={aiConfig.model}
            onChange={v => setModel(v)}
            placeholder="gpt-4o-mini" className="mt-1" />
          <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
            {aiConfig.provider === 'openai' && 'e.g. gpt-4o, gpt-4o-mini, o3-mini'}
            {aiConfig.provider === 'gemini' && 'e.g. gemini-2.0-flash, gemini-2.0-pro'}
            {aiConfig.provider === 'claude' && 'e.g. claude-3-haiku-20240307, claude-3-sonnet-20240229'}
            {aiConfig.provider === 'ollama' && 'e.g. llama3.2, mistral, codellama'}
          </p>
        </div>

        {configured && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(6,182,212,0.1)', color: '#06b6d4' }}>
            <div className="w-1.5 h-1.5 rounded-full bg-current" />
            <span className="text-xs font-medium">AI configured — all features ready</span>
          </div>
        )}
      </div>
    </Card>
  );
}
