'use client';

import { useState, memo } from 'react';
import {
  LayoutDashboard, Target, CheckSquare, Calendar, Brain, Network,
  Database, Briefcase, TrendingUp, Users, Zap, BarChart3, Focus,
  Settings, BookOpen, FileText, Lightbulb, Star, Globe, Shield,
  Code2, Terminal, Workflow, GitBranch, Cpu, Lock, Mail,
  Folder, Tag, Hash, Activity, Rocket, Map, Plus, ChevronDown,
  MoreHorizontal, Pin, Trash2, Edit3, GripVertical, X, Telescope,
} from 'lucide-react';
import { useAtlas, type SidebarItem } from '@/store/atlas-store';

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  LayoutDashboard, Target, CheckSquare, Calendar, Brain, Network,
  Database, Briefcase, TrendingUp, Users, Zap, BarChart3, Focus,
  Settings, BookOpen, FileText, Lightbulb, Star, Globe, Shield,
  Code2, Terminal, Workflow, GitBranch, Cpu, Lock, Mail,
  Folder, Tag, Hash, Activity, Rocket, Map,
};

export function DynIcon({ name, size = 15, color }: { name: string; size?: number; color?: string }) {
  const Comp = ICON_MAP[name] || Folder;
  return <Comp size={size} color={color} />;
}

const ICON_NAMES = Object.keys(ICON_MAP);
const NODE_COLORS = ['#7c5cfc', '#5b8af7', '#3ecf8e', '#f5a623', '#ef4444', '#ec4899', '#06b6d4', '#9090a8'];

function ItemModal({ initial, onSave, onClose, title }: {
  initial?: Partial<SidebarItem>;
  onSave: (item: Partial<SidebarItem>) => void;
  onClose: () => void;
  title: string;
}) {
  const [label, setLabel] = useState(initial?.label || '');
  const [icon, setIcon] = useState(initial?.icon || 'Folder');
  const [color, setColor] = useState(initial?.color || '#7c5cfc');
  const [screen, setScreen] = useState(initial?.screen || 'dashboard');

  const screens = [
    'dashboard', 'goals', 'tasks', 'calendar', 'brain',
    'knowledge', 'database', 'business', 'automation', 'analytics',
    'focus', 'settings', 'onboarding', 'changelog', 'feedback',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="glass-elevated rounded-2xl w-full max-w-sm animate-fade-in-up"
        style={{ border: '1px solid rgba(255,255,255,0.12)' }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
          <button onClick={onClose} aria-label="Close" style={{ color: 'var(--text-tertiary)' }}><X size={14} /></button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Name</label>
            <input autoFocus value={label} onChange={e => setLabel(e.target.value)} placeholder="My Section"
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
              onFocus={e => { e.target.style.borderColor = 'rgba(124,92,252,0.5)' }}
              onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)' }}
              onKeyDown={e => e.key === 'Enter' && label && onSave({ label, icon, color, screen })}
            />
          </div>
          <div>
            <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Opens</label>
            <select value={screen} onChange={e => setScreen(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none capitalize"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}>
              {screens.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-2 mono" style={{ color: 'var(--text-tertiary)' }}>Color</label>
            <div className="flex flex-wrap gap-2">
              {NODE_COLORS.map(c => (
                <button key={c} onClick={() => setColor(c)}
                  className="w-6 h-6 rounded-full border-2 transition-all"
                  style={{ background: c, borderColor: color === c ? '#fff' : 'transparent', transform: color === c ? 'scale(1.2)' : 'scale(1)' }} />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs mb-2 mono" style={{ color: 'var(--text-tertiary)' }}>Icon</label>
            <div className="grid grid-cols-8 gap-1.5 max-h-32 overflow-y-auto pr-1">
              {ICON_NAMES.map(ic => (
                <button key={ic} onClick={() => setIcon(ic)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                  style={{
                    background: icon === ic ? `${color}20` : 'rgba(255,255,255,0.04)',
                    border: icon === ic ? `1px solid ${color}60` : '1px solid transparent',
                  }}>
                  <DynIcon name={ic} size={14} color={icon === ic ? color : 'var(--text-tertiary)'} />
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-1 px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <DynIcon name={icon} size={14} color={color} />
              <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{label || 'Preview'}</span>
            </div>
            <button onClick={() => label && onSave({ label, icon, color, screen })} disabled={!label}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-40"
              style={{ background: '#7c5cfc', color: '#fff' }}>
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const SidebarRow = memo(function SidebarRow({ item, depth = 0 }: { item: SidebarItem; depth?: number }) {
  const { currentScreen, navigate, removeSidebarItem, renameSidebarItem, updateSidebarItem } = useAtlas();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const isActive = currentScreen === item.screen;
  const hasChildren = item.children && item.children.length > 0;

  const startEdit = () => {
    setEditingId(item.id);
    setEditLabel(item.label);
  };

  const commitEdit = () => {
    if (editLabel.trim()) renameSidebarItem(item.id, editLabel.trim());
    setEditingId(null);
  };

  const togglePin = () => updateSidebarItem(item.id, { pinned: !item.pinned });

  return (
    <div>
      <div
        draggable
        onDragStart={() => setDragId(item.id)}
        onDragOver={e => { e.preventDefault(); setDropTarget(item.id); }}
        onDrop={e => {
          e.preventDefault();
          if (dragId && dragId !== item.id) {
            const items = useAtlas.getState().sidebarItems;
            const idx = items.findIndex(i => i.id === dragId);
            const toIdx = items.findIndex(i => i.id === item.id);
            if (idx !== -1 && toIdx !== -1) {
              const reordered = [...items];
              const [moved] = reordered.splice(idx, 1);
              reordered.splice(toIdx, 0, moved);
              useAtlas.getState().setSidebarItems(reordered);
            }
          }
          setDropTarget(null);
          setDragId(null);
        }}
        className="group relative flex items-center gap-2 rounded-xl mx-1 px-2 py-2 cursor-pointer transition-all duration-150 select-none"
        style={{
          paddingLeft: depth > 0 ? `${depth * 12 + 8}px` : undefined,
          background: isActive ? `${item.color}18` : dropTarget === item.id ? 'rgba(255,255,255,0.06)' : 'transparent',
          border: isActive ? `1px solid ${item.color}30` : dropTarget === item.id ? '1px solid rgba(255,255,255,0.12)' : '1px solid transparent',
        }}
        onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; }}
        onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
        onClick={() => !hasChildren && navigate(item.screen)}
      >
        <span className="opacity-0 group-hover:opacity-100 absolute left-1 cursor-grab" style={{ color: 'var(--text-tertiary)' }}>
          <GripVertical size={10} />
        </span>

        {hasChildren ? (
          <button onClick={e => { e.stopPropagation(); updateSidebarItem(item.id, { expanded: !item.expanded }); }}
            className="shrink-0 transition-transform duration-150"
            style={{ color: 'var(--text-tertiary)', transform: item.expanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
            <ChevronDown size={12} />
          </button>
        ) : (<span className="w-3 shrink-0" />)}

        <span className="shrink-0">
          <DynIcon name={item.icon} size={14} color={isActive ? item.color : 'var(--text-tertiary)'} />
        </span>

        {editingId === item.id ? (
          <input autoFocus value={editLabel} onChange={e => setEditLabel(e.target.value)}
            onBlur={commitEdit} onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') setEditingId(null); }}
            onClick={e => e.stopPropagation()}
            className="flex-1 text-sm outline-none bg-transparent"
            style={{ color: 'var(--text-primary)' }} />
        ) : (
          <span className="flex-1 text-sm font-medium truncate"
            style={{ color: isActive ? item.color : 'var(--text-secondary)' }}
            onDoubleClick={startEdit}>
            {item.label}
          </span>
        )}

        {item.pinned && <Pin size={10} className="shrink-0 opacity-60" style={{ color: item.color }} />}

        <button aria-label="More options" className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-white/10 shrink-0 transition-all"
          style={{ color: 'var(--text-tertiary)' }}
          onClick={e => { e.stopPropagation(); setShowMenu(!showMenu); }}>
          <MoreHorizontal size={12} />
        </button>

        {showMenu && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
            <div className="fixed z-50 glass-elevated rounded-xl py-1 w-40 shadow-2xl"
              style={{ border: '1px solid rgba(255,255,255,0.12)', left: 'auto', right: 'auto', top: 'auto' }}>
              {[
                { label: 'Rename', icon: <Edit3 size={11} />, onClick: startEdit },
                { label: item.pinned ? 'Unpin' : 'Pin', icon: <Pin size={11} />, onClick: togglePin },
                { label: 'Delete', icon: <Trash2 size={11} />, onClick: () => removeSidebarItem(item.id), danger: true },
              ].map((action, i) => (
                <button key={i} onClick={() => { action.onClick(); setShowMenu(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm text-left transition-all hover:bg-white/5"
                  style={{ color: action.danger ? '#ef4444' : 'var(--text-secondary)' }}>
                  {action.icon}{action.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {hasChildren && item.expanded && item.children!.map(child => (
        <SidebarRow key={child.id} item={child} depth={depth + 1} />
      ))}
    </div>
  );
});

export function AtlasSidebar() {
  const { sidebarItems, addSidebarItem, user, navigate } = useAtlas();
  const [showAdd, setShowAdd] = useState(false);

  const pinned = sidebarItems.filter(i => i.pinned);
  const unpinned = sidebarItems.filter(i => !i.pinned);

  return (
    <aside className="flex flex-col shrink-0 h-full" style={{ width: 'var(--sidebar-width)', borderRight: '1px solid rgba(255,255,255,0.06)', background: 'rgba(8,8,15,0.95)' }}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#7c5cfc,#5b8af7)' }}>
          <Telescope size={14} color="#fff" />
        </div>
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Atlas OS</span>
      </div>

      {/* Items */}
      <div className="flex-1 overflow-y-auto py-3 space-y-0.5">
        {pinned.length > 0 && (
          <div className="mb-2">
            <div className="flex items-center gap-2 px-4 mb-1">
              <span className="text-xs mono" style={{ color: 'var(--text-tertiary)', fontSize: 9 }}>PINNED</span>
            </div>
            {pinned.map(item => <SidebarRow key={item.id} item={item} />)}
          </div>
        )}
        {unpinned.map(item => <SidebarRow key={item.id} item={item} />)}

        {/* Add button */}
        <button onClick={() => setShowAdd(true)}
          className="flex items-center gap-3 mx-3 mt-2 px-3 py-2 rounded-xl text-sm transition-all hover:bg-white/5"
          style={{ color: 'var(--text-tertiary)', border: '1px dashed rgba(255,255,255,0.08)' }}>
          <Plus size={14} /> Add Section
        </button>
      </div>

      {/* User */}
      <div className="shrink-0 px-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all hover:bg-white/5"
          onClick={() => navigate('settings')}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: 'linear-gradient(135deg,#7c5cfc,#5b8af7)', color: '#fff' }}>
            {user ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'AK'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user?.name || 'Alex Kim'}</div>
            <div className="text-xs truncate mono" style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>{user?.role || 'AI Security Researcher'}</div>
          </div>
          <Settings size={12} style={{ color: 'var(--text-tertiary)' }} />
        </div>
      </div>

      {showAdd && (
        <ItemModal title="Add Section" onClose={() => setShowAdd(false)}
          onSave={data => {
            const newItem: SidebarItem = {
              id: `s-${Date.now()}`, label: data.label || '', icon: data.icon || 'Folder',
              color: data.color || '#7c5cfc', screen: data.screen || 'dashboard',
            };
            addSidebarItem(newItem);
            setShowAdd(false);
          }} />
      )}
    </aside>
  );
}
