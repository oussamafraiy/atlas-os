'use client';

import { useState, useMemo } from 'react';
import { Plus, Search, Trash2, X, CheckCircle2, Circle, PauseCircle, ChevronDown, ChevronRight, Target } from 'lucide-react';
import { useProjectStore } from '@/store/project-store';
import { Modal } from '@/components/atlas-ui';
import type { AtlasTask } from '@/types';

const SKILL_PROGRESS_COLORS = ['#7c5cfc', '#5b8af7', '#3ecf8e', '#f5a623', '#ec4899', '#06b6d4', '#ef4444', '#61DAFB'];

function calcProgress(tasks: AtlasTask[]): number {
  if (tasks.length === 0) return 0;
  const total = tasks.reduce((acc, t) => {
    let count = 1;
    if (t.subtasks?.length) count += t.subtasks.length;
    return acc + count;
  }, 0);
  const done = tasks.reduce((acc, t) => {
    let count = t.done ? 1 : 0;
    if (t.subtasks?.length) count += t.subtasks.filter(st => st.done).length;
    return acc + count;
  }, 0);
  return Math.round((done / total) * 100);
}

function countDone(tasks: AtlasTask[]): number {
  return tasks.reduce((acc, t) => {
    let count = t.done ? 1 : 0;
    if (t.subtasks?.length) count += t.subtasks.filter(st => st.done).length;
    return acc + count;
  }, 0);
}

function countTotal(tasks: AtlasTask[]): number {
  return tasks.reduce((acc, t) => {
    let count = 1;
    if (t.subtasks?.length) count += t.subtasks.length;
    return acc + count;
  }, 0);
}

export default function SkillsPage() {
  const { projects, tasks, addProject, updateProject, removeProject, addTask, updateTask, removeTask, recalculateProgress } = useProjectStore();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectTags, setNewProjectTags] = useState('');
  const [editProjectId, setEditProjectId] = useState<string | null>(null);
  const [editProjectName, setEditProjectName] = useState('');
  const [editProjectDesc, setEditProjectDesc] = useState('');
  const [newTaskTexts, setNewTaskTexts] = useState<Record<string, string>>({});

  const projectColorMap = useMemo(() => {
    const m: Record<string, string> = {};
    projects.forEach((p, i) => { m[p.id] = SKILL_PROGRESS_COLORS[i % SKILL_PROGRESS_COLORS.length]; });
    return m;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter(p => {
      if (filterStatus && p.status !== filterStatus) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase()) && !p.description.toLowerCase().includes(search.toLowerCase()) && !(p.tags || []).some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
      return true;
    });
  }, [projects, search, filterStatus]);

  const tasksByProject = useMemo(() => {
    const m: Record<string, AtlasTask[]> = {};
    for (const t of tasks) {
      if (t.projectId) {
        if (!m[t.projectId]) m[t.projectId] = [];
        m[t.projectId].push(t);
      }
    }
    return m;
  }, [tasks]);

  const handleCreateProject = () => {
    if (!newProjectName.trim()) return;
    addProject({
      name: newProjectName.trim(),
      description: newProjectDesc.trim(),
      progress: 0,
      status: 'active',
      deadline: '',
      tags: newProjectTags.trim() ? newProjectTags.split(',').map(t => t.trim()).filter(Boolean) : [],
    });
    setNewProjectName('');
    setNewProjectDesc('');
    setNewProjectTags('');
    setShowAddProject(false);
  };

  const handleSaveEdit = () => {
    if (!editProjectId || !editProjectName.trim()) return;
    updateProject(editProjectId, { name: editProjectName.trim(), description: editProjectDesc.trim() });
    setEditProjectId(null);
  };

  const handleToggleTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const newDone = !task.done;
    updateTask(taskId, { done: newDone });
    if (task.projectId) recalculateProgress(task.projectId);
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const newSubtasks = task.subtasks.map(st => st.id === subtaskId ? { ...st, done: !st.done } : st);
    updateTask(taskId, { subtasks: newSubtasks });
    if (task.projectId) recalculateProgress(task.projectId);
  };

  const handleAddTask = (projectId: string) => {
    const text = (newTaskTexts[projectId] || '').trim();
    if (!text) return;
    addTask({
      id: `tsk-${Date.now()}`,
      text,
      done: false,
      priority: 'medium',
      tags: [],
      subtasks: [],
      section: 'inbox',
      projectId,
    });
    setNewTaskTexts(prev => ({ ...prev, [projectId]: '' }));
    recalculateProgress(projectId);
  };

  const handleDeleteTask = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    removeTask(taskId);
    if (task?.projectId) recalculateProgress(task.projectId);
  };

  const handleProjectStatusCycle = (projectId: string) => {
    const p = projects.find(pr => pr.id === projectId);
    if (!p) return;
    const next: Record<string, 'active' | 'completed' | 'paused'> = { active: 'completed', completed: 'paused', paused: 'active' };
    updateProject(projectId, { status: next[p.status] });
  };

  const STATUS_ICONS: Record<string, React.ReactNode> = {
    active: <Circle size={13} />,
    completed: <CheckCircle2 size={13} />,
    paused: <PauseCircle size={13} />,
  };
  const STATUS_COLORS: Record<string, string> = {
    active: '#5b8af7',
    completed: '#3ecf8e',
    paused: '#f5a623',
  };
  const FILTERS = ['active', 'completed', 'paused'];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-3 shrink-0 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills…"
            className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none bg-transparent"
            style={{ border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setFilterStatus(null)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{ background: !filterStatus ? 'rgba(124,92,252,0.15)' : 'rgba(255,255,255,0.04)', color: !filterStatus ? '#c4b5fd' : 'var(--text-secondary)' }}>
            All
          </button>
          {FILTERS.map(s => (
            <button key={s} onClick={() => setFilterStatus(f => f === s ? null : s)}
              className="px-3 py-1.5 rounded-lg text-xs capitalize transition-all"
              style={{ background: filterStatus === s ? `${STATUS_COLORS[s]}20` : 'rgba(255,255,255,0.04)', color: filterStatus === s ? STATUS_COLORS[s] : 'var(--text-secondary)' }}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex-1" />
        <div className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>
          {projects.length} skills · {tasks.filter(t => t.projectId).length} tasks
        </div>
        <button onClick={() => setShowAddProject(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all"
          style={{ background: '#7c5cfc', color: '#fff', boxShadow: '0 0 16px rgba(124,92,252,0.3)' }}>
          <Plus size={13} /> Add Skill
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {filteredProjects.map(project => {
            const color = projectColorMap[project.id];
            const ptasks = tasksByProject[project.id] || [];
            const progress = calcProgress(ptasks);
            const done = countDone(ptasks);
            const total = countTotal(ptasks);
            const isExpanded = expandedId === project.id;

            return (
              <div key={project.id}
                className="rounded-2xl flex flex-col transition-all"
                style={{
                  background: 'rgba(14,14,28,0.6)',
                  border: `1px solid ${isExpanded ? `${color}40` : 'rgba(255,255,255,0.06)'}`,
                }}>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5">
                        <button onClick={() => handleProjectStatusCycle(project.id)}
                          className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg transition-all capitalize shrink-0"
                          style={{ background: `${STATUS_COLORS[project.status]}15`, color: STATUS_COLORS[project.status] }}>
                          {STATUS_ICONS[project.status]} {project.status}
                        </button>
                        <button onClick={() => { setEditProjectId(project.id); setEditProjectName(project.name); setEditProjectDesc(project.description); }}
                          className="text-sm font-semibold truncate hover:underline cursor-pointer" style={{ color: 'var(--text-primary)' }}>
                          {project.name}
                        </button>
                      </div>
                      {project.description && (
                        <p className="text-xs mt-1.5" style={{ color: 'var(--text-tertiary)' }}>{project.description}</p>
                      )}
                      {project.tags && project.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {project.tags.map(tag => (
                            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-md" style={{ background: `${color}15`, color }}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <button onClick={() => removeProject(project.id)}
                      className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-900/20 transition-colors" style={{ color: 'var(--text-tertiary)' }}>
                      <Trash2 size={12} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${color}, ${color}99)` }} />
                    </div>
                    <span className="text-xs font-mono shrink-0" style={{ color }}>{progress}%</span>
                    <span className="text-[10px] shrink-0 font-mono" style={{ color: 'var(--text-tertiary)' }}>{done}/{total}</span>
                  </div>

                  <button onClick={() => setExpandedId(isExpanded ? null : project.id)}
                    className="flex items-center gap-1.5 mt-3 text-xs font-medium w-full justify-center py-1.5 rounded-lg transition-all"
                    style={{ color: 'var(--text-tertiary)', background: 'rgba(255,255,255,0.03)' }}>
                    {isExpanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    {isExpanded ? 'Hide Tasks' : `${ptasks.length} Tasks`}
                  </button>
                </div>

                {isExpanded && (
                  <div className="border-t px-4 py-3 space-y-2" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                    {ptasks.map(task => (
                      <div key={task.id} className="group">
                        <div className="flex items-start gap-2.5">
                          <button onClick={() => handleToggleTask(task.id)}
                            className="mt-0.5 shrink-0 transition-colors"
                            style={{ color: task.done ? color : 'var(--text-tertiary)' }}>
                            {task.done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                          </button>
                          <div className="flex-1 min-w-0">
                            <span className="text-xs" style={{ color: task.done ? 'var(--text-tertiary)' : 'var(--text-primary)', textDecoration: task.done ? 'line-through' : 'none' }}>
                              {task.text}
                            </span>
                            {task.subtasks.length > 0 && (
                              <div className="mt-1.5 ml-1 space-y-1">
                                {task.subtasks.map(st => (
                                  <div key={st.id} className="flex items-center gap-2">
                                    <button onClick={() => handleToggleSubtask(task.id, st.id)}
                                      className="shrink-0 transition-colors"
                                      style={{ color: st.done ? '#3ecf8e' : 'var(--text-tertiary)' }}>
                                      {st.done ? <CheckCircle2 size={11} /> : <Circle size={11} />}
                                    </button>
                                    <span className="text-[11px]" style={{ color: st.done ? 'var(--text-tertiary)' : 'var(--text-secondary)', textDecoration: st.done ? 'line-through' : 'none' }}>
                                      {st.text}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                          <button onClick={() => handleDeleteTask(task.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                            <X size={11} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center gap-2 pt-1">
                      <input value={newTaskTexts[project.id] || ''} onChange={e => setNewTaskTexts(prev => ({ ...prev, [project.id]: e.target.value }))}
                        placeholder="Add a task…"
                        onKeyDown={e => { if (e.key === 'Enter') handleAddTask(project.id); }}
                        className="flex-1 px-3 py-1.5 rounded-lg text-xs outline-none bg-transparent"
                        style={{ border: '1px solid rgba(255,255,255,0.06)', color: 'var(--text-primary)' }} />
                      <button onClick={() => handleAddTask(project.id)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium" style={{ background: `${color}20`, color }}>
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredProjects.length === 0 && (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <Target size={32} className="mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
              <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>No skills found</p>
              <button onClick={() => setShowAddProject(true)} className="mt-3 flex items-center gap-1.5 px-3 py-2 mx-auto rounded-xl text-xs font-medium"
                style={{ background: '#7c5cfc', color: '#fff' }}>
                <Plus size={13} /> Add Skill
              </button>
            </div>
          </div>
        )}
      </div>

      {showAddProject && (
        <Modal title="Add Skill" onClose={() => setShowAddProject(false)} width={400}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Skill Name</label>
              <input autoFocus value={newProjectName} onChange={e => setNewProjectName(e.target.value)}
                placeholder="e.g. Rust, Kubernetes, System Design…"
                onKeyDown={e => e.key === 'Enter' && handleCreateProject()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Description</label>
              <input value={newProjectDesc} onChange={e => setNewProjectDesc(e.target.value)}
                placeholder="Optional description…"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Tags (comma-separated)</label>
              <input value={newProjectTags} onChange={e => setNewProjectTags(e.target.value)}
                placeholder="e.g. frontend, react, typescript"
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <button onClick={handleCreateProject} disabled={!newProjectName.trim()}
              className="w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>
              Create Skill
            </button>
          </div>
        </Modal>
      )}

      {editProjectId && (
        <Modal title="Edit Skill" onClose={() => setEditProjectId(null)} width={400}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Name</label>
              <input autoFocus value={editProjectName} onChange={e => setEditProjectName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveEdit()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Description</label>
              <input value={editProjectDesc} onChange={e => setEditProjectDesc(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div className="flex gap-3">
              <button onClick={() => { removeProject(editProjectId); setEditProjectId(null); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
                Delete
              </button>
              <button onClick={handleSaveEdit} disabled={!editProjectName.trim()}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>
                Save
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
