'use client';

import { useState } from 'react';
import { Rocket, Target, Map, Network, CheckCircle, Sparkles, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import { Btn, Input } from '@/components/atlas-ui';
import { useOnboardingStore, type OnboardingState } from '@/store/onboarding-store';
import { useAtlas } from '@/store/atlas-store';
import { useProjectStore } from '@/store/project-store';
import { useRoadmapStore } from '@/store/roadmap-store';
import { trackEvent } from '@/lib/analytics';
import { generateDemoWorkspace } from '@/lib/demo-data';

const STEPS = ['Welcome', 'First Project', 'First Roadmap', 'Knowledge Graph', 'Finish'];

export default function Onboarding() {
  const store = useOnboardingStore();
  const { currentStep, setStep, finish, setDemoLoaded } = store;
  const atlas = useAtlas();
  const projectStore = useProjectStore.getState();
  const roadmapStore = useRoadmapStore.getState();
  const [loading, setLoading] = useState(false);

  const loadDemoData = async () => {
    setLoading(true);
    const demo = generateDemoWorkspace();

    for (let i = 0; i < demo.tasks.length; i++) {
      const t = demo.tasks[i];
      atlas.addTask({
        id: `demo-task-${i}-${Date.now()}`,
        text: t.text,
        done: t.done,
        priority: t.priority,
        tags: t.tags,
        subtasks: [],
        section: t.section,
        dueDate: t.dueDate,
      });
    }

    for (let i = 0; i < demo.notes.length; i++) {
      const n = demo.notes[i];
      atlas.addNote({
        id: `demo-note-${i}-${Date.now()}`,
        title: n.title,
        content: n.content,
        tags: n.tags,
        createdAt: new Date().toISOString().slice(0, 10),
        updatedAt: new Date().toISOString().slice(0, 10),
      });
    }

    for (let i = 0; i < demo.nodes.length; i++) {
      const n = demo.nodes[i];
      atlas.addKNode({
        id: `demo-kn-${i}-${Date.now()}`,
        label: n.label,
        type: n.type,
        color: n.color,
        x: n.x,
        y: n.y,
        description: n.description,
      });
    }

    for (let i = 0; i < demo.edges.length; i++) {
      const e = demo.edges[i];
      atlas.addKEdge({
        id: `demo-ke-${i}-${Date.now()}`,
        from: e.from,
        to: e.to,
      });
    }

    for (const p of demo.phases) {
      await roadmapStore.addPhase(p.title);
    }

    for (const s of demo.skills) {
      await roadmapStore.addSkill({
        phaseId: s.phaseId || '',
        name: s.name,
        category: s.category,
        progress: s.progress,
        status: s.status,
        color: s.color,
        description: s.description,
      });
    }

    for (const p of demo.projects) {
      await projectStore.addProject({
        name: p.name,
        description: p.description,
        progress: 0,
        status: p.status,
        deadline: p.deadline,
        tags: p.tags,
      });
    }

    setDemoLoaded(true);
    trackEvent('demo_data_loaded', { projects: demo.projects.length, skills: demo.skills.length });
    setLoading(false);
  };

  return (
    <div className="flex-1 overflow-y-auto flex items-center justify-center p-8">
      <div className="w-full max-w-xl space-y-6">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7c5cfc,#5b8af7)' }}>
            <Rocket size={20} color="#fff" />
          </div>
        </div>

        <div className="flex items-center gap-2 justify-center">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${i <= currentStep ? '' : ''}`}
                style={{
                  background: i <= currentStep ? '#7c5cfc' : 'rgba(255,255,255,0.06)',
                  color: i <= currentStep ? '#fff' : 'var(--text-tertiary)',
                  boxShadow: i <= currentStep ? '0 0 12px rgba(124,92,252,0.3)' : 'none',
                }}>
                {i < currentStep ? <CheckCircle size={14} /> : i + 1}
              </div>
              {i < STEPS.length - 1 && <div className="w-6 h-px" style={{ background: i < currentStep ? '#7c5cfc' : 'rgba(255,255,255,0.1)' }} />}
            </div>
          ))}
        </div>

        <div className="glass rounded-2xl p-8" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
          {currentStep === 0 && <WelcomeStep store={store} />}
          {currentStep === 1 && <ProjectStep store={store} />}
          {currentStep === 2 && <RoadmapStep store={store} />}
          {currentStep === 3 && <KnowledgeStep store={store} />}
          {currentStep === 4 && <FinishStep store={store} loadDemo={loadDemoData} loading={loading} />}
        </div>

        <div className="flex items-center justify-between">
          <Btn variant="ghost" size="sm" onClick={() => { if (currentStep > 0) setStep(currentStep - 1); else finish(); }}>
            {currentStep > 0 ? <><ArrowLeft size={12} /> Back</> : 'Skip →'}
          </Btn>
          <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
            Step {currentStep + 1} of {STEPS.length}
          </span>
        </div>
      </div>
    </div>
  );
}

function WelcomeStep({ store }: { store: OnboardingState }) {
  return (
    <div className="text-center space-y-4">
      <Sparkles size={32} style={{ color: '#7c5cfc' }} className="mx-auto" />
      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Welcome to Atlas OS</h2>
      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
        Your second brain for productivity. Manage tasks, track goals, visualize your knowledge graph,
        and plan your learning roadmap — all in one place.
      </p>
      <div className="grid grid-cols-3 gap-3 mt-6">
        {[
          { icon: <Target size={18} />, label: 'Projects', desc: 'Track progress' },
          { icon: <Map size={18} />, label: 'Roadmap', desc: 'Plan skills' },
          { icon: <Network size={18} />, label: 'Knowledge', desc: 'Connect ideas' },
        ].map(item => (
          <div key={item.label} className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
            <span style={{ color: '#7c5cfc' }}>{item.icon}</span>
            <p className="text-sm font-medium mt-2" style={{ color: 'var(--text-primary)' }}>{item.label}</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{item.desc}</p>
          </div>
        ))}
      </div>
      <Btn onClick={() => { trackEvent('onboarding_welcome_complete'); store.completeWelcome(); }} className="mt-4">
        Get Started <ArrowRight size={14} />
      </Btn>
    </div>
  );
}

function ProjectStep({ store }: { store: OnboardingState }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const { addTask } = useAtlas();

  const create = () => {
    if (!name.trim()) return;
    addTask({
      id: `onboard-task-${Date.now()}`,
      text: name.trim(),
      done: false,
      priority: 'high',
      tags: ['project'],
      subtasks: desc.trim() ? [{ id: 's1', text: desc.trim(), done: false }] : [],
      section: 'today',
    });
    trackEvent('onboarding_project_created', { name: name.trim() });
    store.completeProject();
  };

  return (
    <div className="space-y-4">
      <Target size={24} style={{ color: '#5b8af7' }} />
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Create Your First Project</h2>
      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>What's the first thing you want to accomplish?</p>
      <Input value={name} onChange={setName} placeholder="Project name (e.g. Learn Rust)" autoFocus />
      <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Short description (optional)"
        className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} rows={2} />
      <div className="flex gap-2">
        <Btn onClick={create} disabled={!name.trim()}>Create Project</Btn>
        <Btn variant="secondary" onClick={() => store.completeProject()}>Skip</Btn>
      </div>
    </div>
  );
}

function RoadmapStep({ store }: { store: OnboardingState }) {
  const [skill, setSkill] = useState('');

  const add = () => {
    if (!skill.trim()) return;
    const roadmapStore = useRoadmapStore.getState();
    roadmapStore.addSkill({
      phaseId: '',
      name: skill.trim(),
      category: 'general',
      progress: 0,
      status: 'active',
      color: '#7c5cfc',
    });
    trackEvent('onboarding_skill_added', { name: skill.trim() });
    setSkill('');
  };

  return (
    <div className="space-y-4">
      <Map size={24} style={{ color: '#3ecf8e' }} />
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Plan Your Learning Roadmap</h2>
      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>What skill do you want to learn? You can add more later.</p>
      <div className="flex gap-2">
        <input value={skill} onChange={e => setSkill(e.target.value)} placeholder="e.g. TypeScript, Rust, Design"
          className="flex-1 px-3 py-2.5 rounded-xl text-sm outline-none"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
          onKeyDown={e => { if (e.key === 'Enter') add(); }} />
        <Btn onClick={add} disabled={!skill.trim()}>Add</Btn>
      </div>
      <Btn variant="secondary" onClick={() => store.completeRoadmap()} className="w-full">Continue →</Btn>
    </div>
  );
}

function KnowledgeStep({ store }: { store: OnboardingState }) {
  const [label, setLabel] = useState('');
  const [type, setType] = useState('idea');

  const add = () => {
    if (!label.trim()) return;
    const atlas = useAtlas.getState();
    const existing = atlas.kNodes;
    atlas.addKNode({
      id: `onboard-node-${Date.now()}`,
      label: label.trim(),
      type,
      color: type === 'goal' ? '#7c5cfc' : type === 'skill' ? '#5b8af7' : type === 'project' ? '#3ecf8e' : '#f5a623',
      x: 300 + Math.random() * 200,
      y: 150 + Math.random() * 200,
    });
    if (existing.length > 0) {
      const last = existing[existing.length - 1];
      atlas.addKEdge({
        id: `onboard-edge-${Date.now()}`,
        from: last.id,
        to: `onboard-node-${Date.now()}`,
      });
    }
    trackEvent('onboarding_node_added', { label: label.trim(), type });
    setLabel('');
  };

  const types = ['idea', 'skill', 'project', 'goal', 'note', 'resource'];

  return (
    <div className="space-y-4">
      <Network size={24} style={{ color: '#06b6d4' }} />
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Build Your Knowledge Graph</h2>
      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>Add your first node — an idea, skill, or anything you want to remember.</p>
      <div className="flex gap-2">
        <Input value={label} onChange={setLabel} placeholder="Node label" autoFocus />
        <select value={type} onChange={e => setType(e.target.value)}
          className="px-3 py-2.5 rounded-xl text-sm outline-none capitalize"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}>
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <Btn onClick={add} disabled={!label.trim()}>Add</Btn>
      </div>
      <Btn variant="secondary" onClick={() => store.completeKnowledge()} className="w-full">Continue →</Btn>
    </div>
  );
}

function FinishStep({ store, loadDemo, loading }: {
  store: OnboardingState;
  loadDemo: () => Promise<void>;
  loading: boolean;
}) {
  return (
    <div className="text-center space-y-4">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto" style={{ background: 'linear-gradient(135deg,#7c5cfc,#3ecf8e)' }}>
        <CheckCircle size={28} color="#fff" />
      </div>
      <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>You're All Set!</h2>
      <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
        Your Atlas OS is ready. Would you like to load a sample workspace with demo data to explore?
      </p>
      <div className="flex flex-col gap-2 mt-4">
        <Btn onClick={async () => { await loadDemo(); trackEvent('onboarding_complete', { withDemo: true }); store.finish(); }} disabled={loading}>
          {loading ? <><Loader2 size={14} className="animate-spin" /> Loading...</> : 'Load Sample Workspace'}
        </Btn>
        <Btn variant="secondary" onClick={() => { trackEvent('onboarding_complete', { withDemo: false }); store.finish(); }}>
          Start Fresh
        </Btn>
      </div>
    </div>
  );
}
