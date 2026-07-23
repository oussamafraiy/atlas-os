'use client';

import { useState } from 'react';
import { Plus, Trash2, Database, Check, Search } from 'lucide-react';
import { useAtlas, type DBTable, type DBColumn } from '@/store/atlas-store';
import { SectionLabel, Badge, Modal } from '@/components/atlas-ui';
import { DynIcon } from '@/components/atlas-sidebar';

function CellValue({ value, type }: { value: string | number | boolean; type: DBColumn['type'] }) {
  if (type === 'checkbox') return <span className="flex items-center">{value ? <Check size={13} style={{ color: '#3ecf8e' }} /> : <span className="w-3 h-3 rounded border" style={{ borderColor: 'rgba(255,255,255,0.2)' }} />}</span>;
  if (type === 'select') return <Badge label={String(value)} color="#7c5cfc" small />;
  return <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{String(value)}</span>;
}

function TableView({ table, onUpdate }: { table: DBTable; onUpdate: (t: DBTable) => void }) {
  const [search, setSearch] = useState('');
  const [editCell, setEditCell] = useState<{ row: number; col: string } | null>(null);
  const [editVal, setEditVal] = useState('');

  const filtered = table.rows.filter(row => !search || table.columns.some(c => String(row[c.id] || '').toLowerCase().includes(search.toLowerCase())));

  const startEdit = (ri: number, col: DBColumn, val: string | number | boolean) => {
    if (col.type === 'checkbox') { const newRows = [...table.rows]; newRows[ri] = { ...newRows[ri], [col.id]: !val }; onUpdate({ ...table, rows: newRows }); return; }
    setEditCell({ row: ri, col: col.id }); setEditVal(String(val || ''));
  };

  const commitEdit = () => { if (!editCell) return; const newRows = [...table.rows]; newRows[editCell.row] = { ...newRows[editCell.row], [editCell.col]: editVal }; onUpdate({ ...table, rows: newRows }); setEditCell(null); };

  const addRow = () => { const newRow: Record<string, string | number | boolean> = {}; table.columns.forEach(c => { newRow[c.id] = c.type === 'number' ? 0 : c.type === 'checkbox' ? false : ''; }); onUpdate({ ...table, rows: [...table.rows, newRow] }); };
  const deleteRow = (ri: number) => { onUpdate({ ...table, rows: table.rows.filter((_, i) => i !== ri) }); };

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${table.name}…`}
            className="pl-8 pr-3 py-1.5 rounded-lg text-sm outline-none w-48"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
            onFocus={e => e.target.style.borderColor = 'rgba(124,92,252,0.4)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
        </div>
        <span className="text-xs mono ml-auto" style={{ color: 'var(--text-tertiary)' }}>{filtered.length} rows</span>
        <button onClick={addRow} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium" style={{ background: '#7c5cfc', color: '#fff' }}><Plus size={12} /> Add Row</button>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full" style={{ borderCollapse: 'collapse', minWidth: '100%' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'sticky', top: 0, background: 'rgba(8,8,15,0.95)', zIndex: 10 }}>
              <th className="w-8 px-4 py-3" />
              {table.columns.map(col => (
                <th key={col.id} className="px-4 py-3 text-left text-xs font-semibold mono" style={{ color: 'var(--text-tertiary)', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
                  {col.name.toUpperCase()} <span className="ml-1.5 opacity-40">{col.type}</span>
                </th>
              ))}
              <th className="w-8 px-2 py-3" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, ri) => (
              <tr key={ri} className="group hover:bg-white/3 transition-all" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td className="px-4 py-3 text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{ri + 1}</td>
                {table.columns.map(col => {
                  const val = row[col.id];
                  const isEditing = editCell?.row === ri && editCell?.col === col.id;
                  return (
                    <td key={col.id} className="px-4 py-3" style={{ whiteSpace: 'nowrap' }} onClick={() => startEdit(ri, col, val)}>
                      {isEditing ? (
                        col.type === 'select' && col.options ? (
                          <select autoFocus value={editVal} onChange={e => setEditVal(e.target.value)} onBlur={commitEdit}
                            className="text-sm outline-none rounded px-1 py-0.5"
                            style={{ background: 'rgba(124,92,252,0.1)', border: '1px solid rgba(124,92,252,0.4)', color: 'var(--text-primary)' }}>
                            {col.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                          </select>
                        ) : (
                          <input autoFocus value={editVal} onChange={e => setEditVal(e.target.value)} onBlur={commitEdit} onKeyDown={e => e.key === 'Enter' && commitEdit()}
                            className="text-sm outline-none bg-transparent border-b" style={{ borderColor: 'rgba(124,92,252,0.5)', color: 'var(--text-primary)' }} />
                        )
                      ) : (<span className="cursor-text"><CellValue value={val} type={col.type} /></span>)}
                    </td>
                  );
                })}
                <td className="px-2 py-3"><button onClick={() => deleteRow(ri)} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-900/20 transition-all" style={{ color: 'var(--text-tertiary)' }}><Trash2 size={12} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DatabaseScreen() {
  const { databases, setDatabases } = useAtlas();
  const [selectedId, setSelectedId] = useState(databases[0]?.id || '');
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');

  const selected = databases.find(d => d.id === selectedId);
  const updateTable = (updated: DBTable) => { setDatabases(databases.map(d => d.id === updated.id ? updated : d)); };

  const createDatabase = () => {
    if (!newName.trim()) return;
    const newDb: DBTable = { id: `db-${Date.now()}`, name: newName.trim(), icon: 'Database', color: '#7c5cfc', columns: [{ id: 'c1', name: 'Name', type: 'text' }, { id: 'c2', name: 'Status', type: 'select', options: ['Active', 'Inactive'] }, { id: 'c3', name: 'Date', type: 'date' }], rows: [] };
    setDatabases([...databases, newDb]); setSelectedId(newDb.id); setShowCreate(false); setNewName('');
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-52 shrink-0 flex flex-col" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="p-4">
          <SectionLabel>Databases</SectionLabel>
          <button onClick={() => setShowCreate(true)} className="w-full mt-3 flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-all"
            style={{ background: 'rgba(124,92,252,0.12)', color: '#c4b5fd', border: '1px solid rgba(124,92,252,0.25)' }}>
            <Plus size={12} /> New Database
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 space-y-0.5">
          {databases.map(db => (
            <button key={db.id} onClick={() => setSelectedId(db.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition-all"
              style={{ background: selectedId === db.id ? `${db.color}15` : 'transparent', border: selectedId === db.id ? `1px solid ${db.color}30` : '1px solid transparent', color: selectedId === db.id ? db.color : 'var(--text-secondary)' }}
              onMouseEnter={e => { if (selectedId !== db.id) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'; }}
              onMouseLeave={e => { if (selectedId !== db.id) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}>
              <DynIcon name={db.icon} size={14} color={selectedId === db.id ? db.color : 'var(--text-tertiary)'} />
              <span className="flex-1 truncate">{db.name}</span>
              <span className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{db.rows.length}</span>
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${selected.color}18` }}>
              <DynIcon name={selected.icon} size={15} color={selected.color} />
            </div>
            <div>
              <h2 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{selected.name}</h2>
              <p className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{selected.columns.length} fields · {selected.rows.length} records</p>
            </div>
            <div className="ml-auto flex items-center gap-2"><Badge label={`${selected.columns.length} fields`} color={selected.color} small /></div>
          </div>
          <TableView table={selected} onUpdate={updateTable} />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Database size={32} className="mx-auto mb-3" style={{ color: 'var(--text-tertiary)' }} />
            <p className="text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Select a database</p>
            <button onClick={() => setShowCreate(true)} className="text-xs mt-2" style={{ color: '#7c5cfc' }}>or create one</button>
          </div>
        </div>
      )}

      {showCreate && (
        <Modal title="New Database" onClose={() => setShowCreate(false)} width={360}>
          <div className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Name</label>
              <input autoFocus value={newName} onChange={e => setNewName(e.target.value)} placeholder="Clients, Books, Ideas…"
                onKeyDown={e => e.key === 'Enter' && createDatabase()}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
                onFocus={e => e.target.style.borderColor = 'rgba(124,92,252,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
            </div>
            <button onClick={createDatabase} disabled={!newName.trim()} className="w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40" style={{ background: '#7c5cfc', color: '#fff' }}>Create</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
