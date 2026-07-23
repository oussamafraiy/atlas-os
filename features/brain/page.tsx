'use client';

import { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Pin, Eye, Edit3, FileText, Hash } from 'lucide-react';
import { useAtlas } from '@/store/atlas-store';
import { SectionLabel } from '@/components/atlas-ui';

function formatDate(str: string) {
  const d = new Date(str);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function SimpleMarkdown({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
      {lines.map((line, i) => {
        if (line.startsWith('# ')) return <h1 key={i} className="text-xl font-bold mt-4 mb-2" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>{line.slice(2)}</h1>;
        if (line.startsWith('## ')) return <h2 key={i} className="text-base font-semibold mt-3 mb-1.5" style={{ color: 'var(--text-primary)' }}>{line.slice(3)}</h2>;
        if (line.startsWith('### ')) return <h3 key={i} className="text-sm font-semibold mt-2 mb-1" style={{ color: 'var(--text-secondary)' }}>{line.slice(4)}</h3>;
        if (line.startsWith('- [ ] ')) return <div key={i} className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded border inline-block shrink-0" style={{ borderColor: 'rgba(255,255,255,0.2)' }} />{line.slice(6)}</div>;
        if (line.startsWith('- [x] ') || line.startsWith('- [X] ')) return <div key={i} className="flex items-center gap-2"><span className="w-3.5 h-3.5 rounded inline-flex items-center justify-center shrink-0" style={{ background: '#3ecf8e' }}>✓</span><span style={{ textDecoration: 'line-through', color: 'var(--text-tertiary)' }}>{line.slice(6)}</span></div>;
        if (line.startsWith('- ')) return <div key={i} className="flex items-start gap-2"><span className="mt-2 w-1 h-1 rounded-full shrink-0" style={{ background: 'var(--text-tertiary)' }} />{line.slice(2)}</div>;
        if (line.startsWith('> ')) return <blockquote key={i} className="pl-3 italic" style={{ borderLeft: '2px solid rgba(124,92,252,0.5)', color: 'var(--text-tertiary)' }}>{line.slice(2)}</blockquote>;
        if (line.startsWith('```')) return <div key={i} className="font-mono text-xs rounded-lg px-3 py-0.5" style={{ background: 'rgba(255,255,255,0.04)', color: '#3ecf8e' }}>{line.slice(3) || ''}</div>;
        if (line === '') return <div key={i} className="h-2" />;
        const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/);
        return (
          <p key={i}>
            {parts.map((p, j) => {
              if (p.startsWith('**') && p.endsWith('**')) return <strong key={j} style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{p.slice(2, -2)}</strong>;
              if (p.startsWith('`') && p.endsWith('`')) return <code key={j} className="px-1.5 py-0.5 rounded text-xs mono" style={{ background: 'rgba(255,255,255,0.06)', color: '#3ecf8e' }}>{p.slice(1, -1)}</code>;
              return <span key={j}>{p}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function SecondBrain() {
  const { notes, addNote, updateNote, removeNote } = useAtlas();
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id || '');
  const [search, setSearch] = useState('');
  const [preview, setPreview] = useState(false);
  const [editTitle, setEditTitle] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const selected = notes.find(n => n.id === selectedId);

  useEffect(() => { if (!selectedId && notes.length > 0) setSelectedId(notes[0].id); }, [notes]);

  const filtered = notes.filter(n => !search || n.title.toLowerCase().includes(search.toLowerCase()) || n.content.toLowerCase().includes(search.toLowerCase()));

  const createNote = () => {
    const id = `n-${Date.now()}`;
    const now = new Date().toISOString().slice(0, 10);
    addNote({ id, title: 'Untitled Note', content: '# Untitled Note\n\n', tags: [], createdAt: now, updatedAt: now });
    setSelectedId(id);
    setTimeout(() => setEditTitle(true), 100);
  };

  const handleContentChange = (content: string) => {
    if (!selected) return;
    updateNote(selected.id, { content, updatedAt: new Date().toISOString().slice(0, 10) });
  };

  const addTag = () => {
    if (!tagInput.trim() || !selected) return;
    if (!selected.tags.includes(tagInput.trim())) updateNote(selected.id, { tags: [...selected.tags, tagInput.trim()] });
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    if (!selected) return;
    updateNote(selected.id, { tags: selected.tags.filter(t => t !== tag) });
  };

  const backlinks = selected ? notes.filter(n => n.id !== selected.id && n.content.includes(`[[${selected.title}]]`)) : [];

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-56 shrink-0 flex flex-col" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="p-3">
          <div className="relative mb-3">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes…"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs outline-none"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
              onFocus={e => e.target.style.borderColor = 'rgba(124,92,252,0.4)'}
              onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
          </div>
          <button onClick={createNote} className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-all"
            style={{ background: 'rgba(124,92,252,0.12)', color: '#c4b5fd', border: '1px solid rgba(124,92,252,0.25)' }}>
            <Plus size={12} /> New Note
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
          {filtered.map(note => (
            <button key={note.id} onClick={() => setSelectedId(note.id)}
              className="w-full text-left p-2.5 rounded-xl transition-all group"
              style={{ background: selectedId === note.id ? 'rgba(124,92,252,0.12)' : 'transparent', border: selectedId === note.id ? '1px solid rgba(124,92,252,0.25)' : '1px solid transparent' }}
              onMouseEnter={e => { if (selectedId !== note.id) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={e => { if (selectedId !== note.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}>
              <div className="flex items-center gap-1.5 mb-1">
                {note.pinned && <Pin size={10} style={{ color: '#7c5cfc' }} />}
                <span className="text-xs font-medium truncate" style={{ color: selectedId === note.id ? '#c4b5fd' : 'var(--text-primary)' }}>{note.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs mono" style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>{formatDate(note.updatedAt)}</span>
                {note.tags.slice(0, 2).map(tag => <span key={tag} className="text-xs" style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>#{tag}</span>)}
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex-1">
              {editTitle ? (
                <input autoFocus value={selected.title} onChange={e => updateNote(selected.id, { title: e.target.value })}
                  onBlur={() => setEditTitle(false)} onKeyDown={e => e.key === 'Enter' && setEditTitle(false)}
                  className="text-sm font-semibold bg-transparent outline-none" style={{ color: 'var(--text-primary)' }} />
              ) : (
                <button onClick={() => setEditTitle(true)} className="flex items-center gap-2 text-sm font-semibold hover:opacity-70 transition-all" style={{ color: 'var(--text-primary)' }}>
                  {selected.title} <Edit3 size={12} style={{ color: 'var(--text-tertiary)' }} />
                </button>
              )}
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>Updated {formatDate(selected.updatedAt)}</span>
                <span style={{ color: 'var(--text-tertiary)' }}>·</span>
                <span className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{selected.content.length} chars</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateNote(selected.id, { pinned: !selected.pinned })}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-all" style={{ color: selected.pinned ? '#7c5cfc' : 'var(--text-tertiary)' }}>
                <Pin size={14} />
              </button>
              <button onClick={() => setPreview(p => !p)} className="p-1.5 rounded-lg hover:bg-white/10 transition-all" style={{ color: preview ? '#7c5cfc' : 'var(--text-tertiary)' }}>
                <Eye size={14} />
              </button>
              <button onClick={() => { removeNote(selected.id); setSelectedId(notes.find(n => n.id !== selected.id)?.id || ''); }}
                className="p-1.5 rounded-lg hover:bg-red-900/20 transition-all" style={{ color: 'var(--text-tertiary)' }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 px-5 py-2 shrink-0 flex-wrap" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <Hash size={12} style={{ color: 'var(--text-tertiary)' }} />
            {selected.tags.map(tag => (
              <button key={tag} onClick={() => removeTag(tag)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-md text-xs transition-all hover:opacity-70"
                style={{ background: 'rgba(124,92,252,0.12)', color: '#c4b5fd', border: '1px solid rgba(124,92,252,0.25)' }}>
                {tag} <span style={{ opacity: 0.6 }}>×</span>
              </button>
            ))}
            <input value={tagInput} onChange={e => setTagInput(e.target.value)} placeholder="Add tag…"
              onKeyDown={e => e.key === 'Enter' && addTag()}
              className="text-xs bg-transparent outline-none" style={{ color: 'var(--text-secondary)', width: 80 }} />
          </div>

          <div className="flex-1 overflow-hidden flex">
            {preview ? (
              <div className="flex-1 overflow-y-auto px-8 py-6"><SimpleMarkdown content={selected.content} /></div>
            ) : (
              <textarea value={selected.content} onChange={e => handleContentChange(e.target.value)}
                className="flex-1 px-8 py-6 resize-none outline-none text-sm leading-relaxed"
                style={{ background: 'transparent', color: 'var(--text-secondary)', fontFamily: 'Geist Mono, monospace', fontSize: 13, lineHeight: '1.8' }}
                placeholder="Start writing in Markdown…" />
            )}
            {backlinks.length > 0 && (
              <div className="w-48 shrink-0 p-4" style={{ borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
                <SectionLabel>Backlinks</SectionLabel>
                <div className="mt-3 space-y-1.5">
                  {backlinks.map(n => (
                    <button key={n.id} onClick={() => setSelectedId(n.id)}
                      className="flex items-center gap-2 w-full text-left p-2 rounded-lg text-xs hover:bg-white/5 transition-all"
                      style={{ color: 'var(--text-secondary)' }}>
                      <FileText size={11} style={{ color: '#7c5cfc' }} /> {n.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <FileText size={32} className="mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
            <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>No note selected</p>
            <p className="text-xs mb-4" style={{ color: 'var(--text-tertiary)' }}>Select a note or create a new one</p>
            <button onClick={createNote} className="px-4 py-2 rounded-xl text-xs font-medium" style={{ background: '#7c5cfc', color: '#fff' }}>New Note</button>
          </div>
        </div>
      )}
    </div>
  );
}
