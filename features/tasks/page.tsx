'use client';

import { useState } from 'react';
import { CheckCircle2, Circle, Plus, X, ChevronDown, ChevronRight, Inbox, Calendar, Clock, Search } from 'lucide-react';
import { useAtlas, type AtlasTask } from '@/store/atlas-store';
import { Badge, priorityColor } from '@/components/atlas-ui';

type Section = 'inbox' | 'today' | 'upcoming';

const SECTION_META: Record<Section, { label: string; color: string; icon: React.ReactNode }> = {
  inbox: { label: 'Inbox', color: '#9090a8', icon: <Inbox size={14} /> },
  today: { label: 'Today', color: '#7c5cfc', icon: <Clock size={14} /> },
  upcoming: { label: 'Upcoming', color: '#5b8af7', icon: <Calendar size={14} /> },
};

const PRIORITY_LABELS = ['none', 'low', 'medium', 'high'] as const;

function TaskRow({ task, onToggle, onRemove, onUpdate }: { task: AtlasTask; onToggle: () => void; onRemove: () => void; onUpdate: (updates: Partial<AtlasTask>) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [editing, setEditing] = useState(false);
  const [newSub, setNewSub] = useState('');

  const commitEdit = () => { if (editText.trim()) onUpdate({ text: editText.trim() }); setEditing(false); };

  const addSub = () => {
    if (!newSub.trim()) return;
    onUpdate({ subtasks: [...task.subtasks, { id: `st-${Date.now()}`, text: newSub.trim(), done: false }] });
    setNewSub('');
  };

  const toggleSub = (subId: string) => { onUpdate({ subtasks: task.subtasks.map(s => s.id === subId ? { ...s, done: !s.done } : s) }); };

  return (
    <div className="group rounded-xl transition-all" style={{ border: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="flex items-center gap-3 p-3"
        style={{ background: task.done ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.03)', borderRadius: 12 }}>
        <button onClick={onToggle} className="shrink-0 transition-all">
          {task.done ? <CheckCircle2 size={16} style={{ color: '#3ecf8e' }} /> : <Circle size={16} style={{ color: 'var(--text-tertiary)' }} />}
        </button>
        <span className="w-2 h-2 rounded-full shrink-0" style={{ background: priorityColor(task.priority) }} />
        {editing ? (
          <input autoFocus value={editText} onChange={e => setEditText(e.target.value)}
            onBlur={commitEdit} onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') setEditing(false); }}
            className="flex-1 text-sm outline-none bg-transparent" style={{ color: 'var(--text-primary)' }} />
        ) : (
          <span className="flex-1 text-sm cursor-text"
            style={{ color: task.done ? 'var(--text-tertiary)' : 'var(--text-primary)', textDecoration: task.done ? 'line-through' : 'none' }}
            onDoubleClick={() => setEditing(true)}>
            {task.text}
          </span>
        )}
        <div className="flex items-center gap-1.5 shrink-0">
          {task.tags.map(tag => <Badge key={tag} label={tag} color="#9090a8" small />)}
          {task.dueDate && <span className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{task.dueDate.slice(5)}</span>}
          {task.subtasks.length > 0 && (
            <button onClick={() => setExpanded(e => !e)} className="text-xs flex items-center gap-0.5" style={{ color: 'var(--text-tertiary)' }}>
              {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              <span className="mono">{task.subtasks.filter(s => s.done).length}/{task.subtasks.length}</span>
            </button>
          )}
          <button onClick={onRemove} className="opacity-0 group-hover:opacity-100 transition-all p-0.5 rounded hover:bg-white/10" style={{ color: 'var(--text-tertiary)' }}>
            <X size={12} />
          </button>
        </div>
      </div>
      {expanded && (
        <div className="pb-2 px-3 space-y-1">
          {task.subtasks.map(sub => (
            <div key={sub.id} className="flex items-center gap-3 pl-7 py-1.5 rounded-lg hover:bg-white/3 transition-all">
              <button onClick={() => toggleSub(sub.id)}>
                {sub.done ? <CheckCircle2 size={13} style={{ color: '#3ecf8e' }} /> : <Circle size={13} style={{ color: 'var(--text-tertiary)' }} />}
              </button>
              <span className="text-xs flex-1" style={{ color: sub.done ? 'var(--text-tertiary)' : 'var(--text-secondary)', textDecoration: sub.done ? 'line-through' : 'none' }}>
                {sub.text}
              </span>
            </div>
          ))}
          <div className="flex items-center gap-2 pl-7 pt-1">
            <input value={newSub} onChange={e => setNewSub(e.target.value)} placeholder="Add subtask…"
              onKeyDown={e => e.key === 'Enter' && addSub()}
              className="flex-1 text-xs bg-transparent outline-none" style={{ color: 'var(--text-secondary)' }} />
            {newSub && <button onClick={addSub} style={{ color: '#7c5cfc' }}><Plus size={12} /></button>}
          </div>
        </div>
      )}
    </div>
  );
}

function AddTaskRow({ onAdd }: { onAdd: (text: string, priority: AtlasTask['priority']) => void }) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<AtlasTask['priority']>('none');
  const [open, setOpen] = useState(false);

  const submit = () => { if (!text.trim()) return; onAdd(text.trim(), priority); setText(''); setPriority('none'); setOpen(false); };

  return (
    <div>
      {!open ? (
        <button onClick={() => setOpen(true)}
          className="flex items-center gap-2 w-full p-3 rounded-xl text-sm transition-all hover:bg-white/5"
          style={{ color: 'var(--text-tertiary)', border: '1px dashed rgba(255,255,255,0.06)' }}>
          <Plus size={14} /> Add task
        </button>
      ) : (
        <div className="p-3 rounded-xl space-y-3" style={{ background: 'rgba(124,92,252,0.06)', border: '1px solid rgba(124,92,252,0.2)' }}>
          <input autoFocus value={text} onChange={e => setText(e.target.value)} placeholder="Task name…"
            onKeyDown={e => { if (e.key === 'Enter') submit(); if (e.key === 'Escape') setOpen(false); }}
            className="w-full text-sm bg-transparent outline-none" style={{ color: 'var(--text-primary)' }} />
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {PRIORITY_LABELS.map(p => (
                <button key={p} onClick={() => setPriority(p)}
                  className="px-2 py-0.5 rounded text-xs capitalize transition-all"
                  style={{ background: priority === p ? `${priorityColor(p)}20` : 'transparent', color: priority === p ? priorityColor(p) : 'var(--text-tertiary)' }}>
                  {p}
                </button>
              ))}
            </div>
            <div className="ml-auto flex gap-2">
              <button onClick={() => setOpen(false)} className="text-xs px-2 py-1 rounded" style={{ color: 'var(--text-tertiary)' }}>Cancel</button>
              <button onClick={submit} disabled={!text.trim()} className="text-xs px-3 py-1 rounded-lg font-medium disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>Add</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TasksScreen() {
  const { tasks, addTask, updateTask, removeTask } = useAtlas();
  const [activeSection, setActiveSection] = useState<Section>('today');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');

  const sectionTasks = tasks.filter(t => {
    if (t.section !== activeSection) return false;
    if (search && !t.text.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter !== 'all' && t.priority !== filter) return false;
    return true;
  });
  const done = sectionTasks.filter(t => t.done);
  const remaining = sectionTasks.filter(t => !t.done);

  const handleAdd = (text: string, priority: AtlasTask['priority']) => {
    addTask({ id: `t-${Date.now()}`, text, done: false, priority, tags: [], subtasks: [], section: activeSection });
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-48 shrink-0 p-4 flex flex-col gap-0.5" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        {(Object.entries(SECTION_META) as [Section, typeof SECTION_META[Section]][]).map(([key, meta]) => {
          const count = tasks.filter(t => t.section === key && !t.done).length;
          return (
            <button key={key} onClick={() => setActiveSection(key)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition-all"
              style={{ background: activeSection === key ? 'rgba(124,92,252,0.12)' : 'transparent', color: activeSection === key ? '#c4b5fd' : 'var(--text-secondary)' }}>
              <span style={{ color: activeSection === key ? meta.color : 'var(--text-tertiary)' }}>{meta.icon}</span>
              <span className="flex-1">{meta.label}</span>
              {count > 0 && <span className="text-xs mono px-1.5 py-0.5 rounded-full" style={{ background: `${meta.color}20`, color: meta.color }}>{count}</span>}
            </button>
          );
        })}
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="relative flex-1 max-w-xs">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks…"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg text-sm outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
              onFocus={e => e.target.style.borderColor = 'rgba(124,92,252,0.4)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
          </div>
          <div className="flex items-center gap-1">
            {['all', 'high', 'medium', 'low'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-2.5 py-1 rounded-lg text-xs capitalize transition-all"
                style={{ background: filter === f ? 'rgba(124,92,252,0.15)' : 'transparent', color: filter === f ? '#c4b5fd' : 'var(--text-tertiary)' }}>
                {f}
              </button>
            ))}
          </div>
          <span className="text-xs mono ml-auto" style={{ color: 'var(--text-tertiary)' }}>{done.length}/{sectionTasks.length} done</span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="space-y-1.5">
            {remaining.map(task => (
              <TaskRow key={task.id} task={task} onToggle={() => updateTask(task.id, { done: true })} onRemove={() => removeTask(task.id)} onUpdate={updates => updateTask(task.id, updates)} />
            ))}
          </div>
          <AddTaskRow onAdd={handleAdd} />
          {done.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.05)' }} />
                <span className="text-xs mono px-2" style={{ color: 'var(--text-tertiary)' }}>Completed ({done.length})</span>
                <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.05)' }} />
              </div>
              <div className="space-y-1.5 opacity-50">
                {done.map(task => (
                  <TaskRow key={task.id} task={task} onToggle={() => updateTask(task.id, { done: false })} onRemove={() => removeTask(task.id)} onUpdate={updates => updateTask(task.id, updates)} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
