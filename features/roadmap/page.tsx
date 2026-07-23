'use client';

import { useState, useRef } from 'react';
import { Plus, Search, Trash2, X, GripVertical, ChevronRight, Lock, CheckCircle2, Circle } from 'lucide-react';
import { useRoadmapStore } from '@/store/roadmap-store';
import { Modal } from '@/components/atlas-ui';
import { AIProjectAssistant } from './components/ai-project-assistant';
import { AIRoadmapBuilder } from './components/ai-roadmap-builder';

const STATUS_ICONS: Record<string, React.ReactNode> = {
  active: <Circle size={12} />,
  completed: <CheckCircle2 size={12} />,
  locked: <Lock size={12} />,
};
const STATUS_COLORS: Record<string, string> = {
  active: '#5b8af7',
  completed: '#3ecf8e',
  locked: '#555568',
};

const CATEGORY_COLORS: Record<string, string> = {
  frontend: '#61DAFB',
  backend: '#339933',
  language: '#f5a623',
  devops: '#2496ED',
  architecture: '#ec4899',
  security: '#ef4444',
  ai: '#7c5cfc',
};

export default function RoadmapPage() {
  const {
    phases, skills, search, filterCategory,
    setSearch, setFilterCategory,
    addPhase, removePhase,
    addSkill, removeSkill, updateSkill, moveSkill, toggleStatus,
    getFilteredPhases, getSkillsForPhase, allCategories,
  } = useRoadmapStore();

  const [showAddPhase, setShowAddPhase] = useState(false);
  const [newPhaseTitle, setNewPhaseTitle] = useState('');
  const [addSkillPhaseId, setAddSkillPhaseId] = useState<string | null>(null);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('frontend');
  const [newSkillColor, setNewSkillColor] = useState('#7c5cfc');
  const [editSkillId, setEditSkillId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editProgress, setEditProgress] = useState(0);
  const [draggedSkillId, setDraggedSkillId] = useState<string | null>(null);
  const [dragOverPhaseId, setDragOverPhaseId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const filteredPhases = getFilteredPhases();
  const categories = allCategories();

  const handleCreatePhase = () => {
    if (!newPhaseTitle.trim()) return;
    addPhase(newPhaseTitle.trim());
    setNewPhaseTitle('');
    setShowAddPhase(false);
    setTimeout(() => {
      if (scrollRef.current) scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
    }, 50);
  };

  const handleAddSkill = () => {
    if (!addSkillPhaseId || !newSkillName.trim()) return;
    addSkill({
      name: newSkillName.trim(),
      phaseId: addSkillPhaseId,
      category: newSkillCategory,
      progress: 0,
      status: 'active',
      color: newSkillColor,
    });
    setNewSkillName('');
    setAddSkillPhaseId(null);
  };

  const handleSaveEdit = () => {
    if (!editSkillId || !editName.trim()) return;
    updateSkill(editSkillId, { name: editName.trim(), progress: editProgress });
    setEditSkillId(null);
  };

  const handleDragStart = (e: React.DragEvent, skillId: string) => {
    setDraggedSkillId(skillId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', skillId);
  };

  const handleDragOver = (e: React.DragEvent, phaseId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverPhaseId(phaseId);
  };

  const handleDrop = (e: React.DragEvent, phaseId: string) => {
    e.preventDefault();
    const skillId = e.dataTransfer.getData('text/plain');
    if (skillId && draggedSkillId === skillId) {
      const skill = skills.find(s => s.id === skillId);
      if (skill && skill.phaseId !== phaseId) {
        moveSkill(skillId, phaseId);
      }
    }
    setDraggedSkillId(null);
    setDragOverPhaseId(null);
  };

  const handleDragEnd = () => {
    setDraggedSkillId(null);
    setDragOverPhaseId(null);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-3 shrink-0 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="relative flex-1 max-w-xs">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills…"
            className="w-full pl-8 pr-3 py-2 rounded-xl text-sm outline-none bg-transparent"
            style={{ border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button onClick={() => setFilterCategory(null)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{ background: !filterCategory ? 'rgba(124,92,252,0.15)' : 'rgba(255,255,255,0.04)', color: !filterCategory ? '#c4b5fd' : 'var(--text-secondary)' }}>
            All
          </button>
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
              className="px-3 py-1.5 rounded-lg text-xs capitalize transition-all"
              style={{ background: filterCategory === cat ? `${CATEGORY_COLORS[cat] || '#7c5cfc'}20` : 'rgba(255,255,255,0.04)', color: filterCategory === cat ? CATEGORY_COLORS[cat] || '#7c5cfc' : 'var(--text-secondary)' }}>
              {cat}
            </button>
          ))}
        </div>
        <AIProjectAssistant />
        <AIRoadmapBuilder />
        <div className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>
          {skills.length} skills · {phases.length} phases
        </div>
        <button onClick={() => setShowAddPhase(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all"
          style={{ background: '#7c5cfc', color: '#fff', boxShadow: '0 0 16px rgba(124,92,252,0.3)' }}>
          <Plus size={13} /> Add Phase
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-x-auto overflow-y-hidden p-6 gap-5 flex"
        style={{ scrollBehavior: 'smooth' }}>
        {filteredPhases.map(phase => {
          const phaseSkills = getSkillsForPhase(phase.id);
          return (
            <div key={phase.id}
              className="flex flex-col rounded-2xl shrink-0"
              style={{
                width: 280,
                background: 'rgba(14,14,28,0.6)',
                border: `1px solid ${dragOverPhaseId === phase.id ? phase.color + '50' : 'rgba(255,255,255,0.06)'}`,
                transition: 'border-color 0.2s',
                maxHeight: '100%',
              }}
              onDragOver={e => handleDragOver(e, phase.id)}
              onDrop={e => handleDrop(e, phase.id)}>
              <div className="flex items-center justify-between px-4 py-3 shrink-0 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ background: phase.color }} />
                  <span className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{phase.title}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-md font-mono" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-tertiary)' }}>
                    {phaseSkills.length}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => { setAddSkillPhaseId(phase.id); setNewSkillCategory('frontend'); setNewSkillColor('#7c5cfc'); }}
                    aria-label="Add skill" className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors" style={{ color: 'var(--text-tertiary)' }}>
                    <Plus size={13} />
                  </button>
                  <button onClick={() => removePhase(phase.id)}
                    aria-label="Delete phase" className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-900/20 transition-colors" style={{ color: 'var(--text-tertiary)' }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2.5" style={{ minHeight: 120 }}>
                {phaseSkills.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>No skills yet</p>
                    <button onClick={() => { setAddSkillPhaseId(phase.id); setNewSkillCategory('frontend'); setNewSkillColor('#7c5cfc'); }}
                      className="mt-2 text-xs font-medium" style={{ color: '#7c5cfc' }}>
                      + Add Skill
                    </button>
                  </div>
                )}
                {phaseSkills.map(skill => (
                  <div key={skill.id}
                    draggable
                    onDragStart={e => handleDragStart(e, skill.id)}
                    onDragEnd={handleDragEnd}
                    className="group rounded-xl p-3 cursor-grab active:cursor-grabbing transition-all"
                    style={{
                      background: draggedSkillId === skill.id ? 'rgba(124,92,252,0.12)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${draggedSkillId === skill.id ? 'rgba(124,92,252,0.3)' : 'rgba(255,255,255,0.06)'}`,
                      opacity: draggedSkillId === skill.id ? 0.5 : 1,
                    }}>
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                        <GripVertical size={12} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                            {skill.name}
                          </span>
                          <button onClick={() => { setEditSkillId(skill.id); setEditName(skill.name); setEditProgress(skill.progress); }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0" style={{ color: 'var(--text-tertiary)' }}>
                            <ChevronRight size={12} />
                          </button>
                        </div>
                        {skill.description && (
                          <p className="text-[10px] mt-0.5 truncate" style={{ color: 'var(--text-tertiary)' }}>{skill.description}</p>
                        )}
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                            <div className="h-full rounded-full transition-all" style={{ width: `${skill.progress}%`, background: skill.color }} />
                          </div>
                          <span className="text-[10px] font-mono shrink-0" style={{ color: skill.color }}>{skill.progress}%</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1.5">
                          <button onClick={() => toggleStatus(skill.id)}
                            className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md transition-all"
                            style={{ background: `${STATUS_COLORS[skill.status]}15`, color: STATUS_COLORS[skill.status] }}>
                            {STATUS_ICONS[skill.status]} {skill.status}
                          </button>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md capitalize" style={{ background: `${CATEGORY_COLORS[skill.category] || '#7c5cfc'}15`, color: CATEGORY_COLORS[skill.category] || '#7c5cfc' }}>
                            {skill.category}
                          </span>
                        </div>
                      </div>
                      <button onClick={() => removeSkill(skill.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity mt-0.5 shrink-0 hover:text-red-400" style={{ color: 'var(--text-tertiary)' }}>
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {filteredPhases.length === 0 && (
          <div className="flex items-center justify-center flex-1">
            <div className="text-center">
              <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>No phases match your filters</p>
              <button onClick={() => setShowAddPhase(true)} className="mt-3 flex items-center gap-1.5 px-3 py-2 mx-auto rounded-xl text-xs font-medium"
                style={{ background: '#7c5cfc', color: '#fff' }}>
                <Plus size={13} /> Add Phase
              </button>
            </div>
          </div>
        )}
      </div>

      {showAddPhase && (
        <Modal title="Add Phase" onClose={() => setShowAddPhase(false)} width={360}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Phase Title</label>
              <input autoFocus value={newPhaseTitle} onChange={e => setNewPhaseTitle(e.target.value)}
                placeholder="e.g. Foundation, Advanced…"
                onKeyDown={e => e.key === 'Enter' && handleCreatePhase()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <button onClick={handleCreatePhase} disabled={!newPhaseTitle.trim()}
              className="w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>
              Create Phase
            </button>
          </div>
        </Modal>
      )}

      {addSkillPhaseId && (
        <Modal title="Add Skill" onClose={() => setAddSkillPhaseId(null)} width={360}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Skill Name</label>
              <input autoFocus value={newSkillName} onChange={e => setNewSkillName(e.target.value)}
                placeholder="Skill name…"
                onKeyDown={e => e.key === 'Enter' && handleAddSkill()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Category</label>
              <select value={newSkillCategory} onChange={e => { setNewSkillCategory(e.target.value); setNewSkillColor(CATEGORY_COLORS[e.target.value] || '#7c5cfc'); }}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}>
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                {categories.length === 0 && <option value="frontend">frontend</option>}
                <option value="frontend">frontend</option>
                <option value="backend">backend</option>
                <option value="language">language</option>
                <option value="devops">devops</option>
                <option value="architecture">architecture</option>
                <option value="security">security</option>
                <option value="ai">ai</option>
              </select>
            </div>
            <button onClick={handleAddSkill} disabled={!newSkillName.trim()}
              className="w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>
              Add Skill
            </button>
          </div>
        </Modal>
      )}

      {editSkillId && (
        <Modal title="Edit Skill" onClose={() => setEditSkillId(null)} width={360}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Name</label>
              <input autoFocus value={editName} onChange={e => setEditName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveEdit()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Progress</label>
              <div className="flex items-center gap-3">
                <input type="range" min={0} max={100} value={editProgress} onChange={e => setEditProgress(Number(e.target.value))}
                  className="flex-1" style={{ accentColor: '#7c5cfc' }} />
                <span className="text-xs font-mono w-10 text-right" style={{ color: 'var(--text-primary)' }}>{editProgress}%</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { removeSkill(editSkillId); setEditSkillId(null); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium" style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}>
                Delete
              </button>
              <button onClick={handleSaveEdit} disabled={!editName.trim()}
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
