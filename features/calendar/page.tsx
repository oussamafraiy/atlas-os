'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useAtlas } from '@/store/atlas-store';
import { SectionLabel } from '@/components/atlas-ui';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
type View = 'month' | 'week' | 'day';

function getDaysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate(); }
function getFirstDayOfMonth(year: number, month: number) { return new Date(year, month, 1).getDay(); }

export default function CalendarScreen() {
  const { tasks, addTask } = useAtlas();
  const today = new Date();
  const [view, setView] = useState<View>('month');
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  const [showAdd, setShowAdd] = useState(false);
  const [newTask, setNewTask] = useState('');

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const prevDays = getDaysInMonth(year, month - 1);

  const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const tasksByDate: Record<string, typeof tasks> = {};
  tasks.forEach(t => { if (t.dueDate) { if (!tasksByDate[t.dueDate]) tasksByDate[t.dueDate] = []; tasksByDate[t.dueDate].push(t); } });

  const addTaskOnDay = () => {
    if (!newTask.trim() || !selectedDay) return;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    const isToday = dateStr === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    addTask({ id: `t-${Date.now()}`, text: newTask.trim(), done: false, priority: 'medium', tags: [], subtasks: [], section: isToday ? 'today' : 'upcoming', dueDate: dateStr });
    setNewTask('');
    setShowAdd(false);
  };

  const cells: { day: number; isCurrentMonth: boolean }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) cells.push({ day: prevDays - i, isCurrentMonth: false });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ day: d, isCurrentMonth: true });
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) cells.push({ day: d, isCurrentMonth: false });

  const selectedDateStr = selectedDay ? `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}` : null;
  const selectedTasks = selectedDateStr ? (tasksByDate[selectedDateStr] || []) : [];
  const HOURS = Array.from({ length: 14 }, (_, i) => i + 7);

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-4 px-5 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3">
            <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-white/10 transition-all" style={{ color: 'var(--text-secondary)' }}><ChevronLeft size={16} /></button>
            <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)', minWidth: 160, textAlign: 'center', letterSpacing: '-0.02em' }}>{MONTHS[month]} {year}</h2>
            <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-white/10 transition-all" style={{ color: 'var(--text-secondary)' }}><ChevronRight size={16} /></button>
          </div>
          <div className="flex items-center gap-1 ml-auto">
            {(['month', 'week', 'day'] as View[]).map(v => (
              <button key={v} onClick={() => setView(v)} className="px-3 py-1.5 rounded-lg text-xs capitalize transition-all"
                style={{ background: view === v ? 'rgba(124,92,252,0.15)' : 'transparent', color: view === v ? '#c4b5fd' : 'var(--text-secondary)' }}>
                {v}
              </button>
            ))}
            <button onClick={() => { setSelectedDay(today.getDate()); setMonth(today.getMonth()); setYear(today.getFullYear()); }}
              className="px-3 py-1.5 rounded-lg text-xs ml-2 transition-all"
              style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
              Today
            </button>
          </div>
        </div>

        {view === 'month' && (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-7 mb-2">
              {DAYS.map(d => <div key={d} className="text-center text-xs py-1 mono" style={{ color: 'var(--text-tertiary)' }}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((cell, i) => {
                const dateStr = cell.isCurrentMonth ? `${year}-${String(month + 1).padStart(2, '0')}-${String(cell.day).padStart(2, '0')}` : null;
                const dayTasks = dateStr ? (tasksByDate[dateStr] || []) : [];
                const isToday = cell.isCurrentMonth && cell.day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
                const isSelected = cell.isCurrentMonth && cell.day === selectedDay;
                return (
                  <div key={i} onClick={() => cell.isCurrentMonth && setSelectedDay(cell.day)}
                    className="min-h-[80px] p-2 rounded-xl cursor-pointer transition-all"
                    style={{
                      background: isSelected ? 'rgba(124,92,252,0.12)' : isToday ? 'rgba(124,92,252,0.06)' : 'rgba(255,255,255,0.02)',
                      border: isSelected ? '1px solid rgba(124,92,252,0.4)' : isToday ? '1px solid rgba(124,92,252,0.2)' : '1px solid rgba(255,255,255,0.04)',
                      opacity: cell.isCurrentMonth ? 1 : 0.3,
                    }}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-xs font-medium mono ${isToday ? 'w-5 h-5 rounded-full flex items-center justify-center' : ''}`}
                        style={{ color: isToday ? '#fff' : cell.isCurrentMonth ? 'var(--text-secondary)' : 'var(--text-tertiary)', background: isToday ? '#7c5cfc' : 'transparent' }}>
                        {cell.day}
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      {dayTasks.slice(0, 3).map(t => (
                        <div key={t.id} className="text-xs px-1.5 py-0.5 rounded truncate"
                          style={{ background: t.done ? 'rgba(62,207,142,0.15)' : 'rgba(124,92,252,0.15)', color: t.done ? '#3ecf8e' : '#c4b5fd', textDecoration: t.done ? 'line-through' : 'none' }}>
                          {t.text}
                        </div>
                      ))}
                      {dayTasks.length > 3 && <div className="text-xs px-1" style={{ color: 'var(--text-tertiary)' }}>+{dayTasks.length - 3} more</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === 'week' && (
          <div className="flex-1 overflow-y-auto">
            <div className="grid" style={{ gridTemplateColumns: '60px repeat(7, 1fr)', minWidth: 700 }}>
              <div className="sticky top-0 z-10" style={{ background: 'var(--surface-0)' }} />
              {DAYS.map((d, di) => {
                const dayDate = new Date(year, month, (selectedDay || today.getDate()) - (new Date(year, month, selectedDay || today.getDate()).getDay()) + di);
                return (
                  <div key={d} className="sticky top-0 z-10 text-center py-2 text-xs" style={{ background: 'var(--surface-0)', borderBottom: '1px solid rgba(255,255,255,0.06)', color: 'var(--text-secondary)' }}>
                    <div className="mono">{d}</div>
                    <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{dayDate.getDate()}</div>
                  </div>
                );
              })}
              {HOURS.map(h => (
                <>
                  <div key={`h-${h}`} className="border-r text-right pr-3 py-4 text-xs mono" style={{ borderColor: 'rgba(255,255,255,0.06)', color: 'var(--text-tertiary)' }}>{h}:00</div>
                  {DAYS.map((_, di) => (
                    <div key={`${h}-${di}`} className="border-r border-b min-h-[60px]"
                      style={{ borderColor: 'rgba(255,255,255,0.04)', background: di === (new Date().getDay()) && h === new Date().getHours() ? 'rgba(124,92,252,0.04)' : 'transparent' }} />
                  ))}
                </>
              ))}
            </div>
          </div>
        )}

        {view === 'day' && (
          <div className="flex-1 overflow-y-auto p-4">
            <div className="flex gap-4">
              <div className="w-12 shrink-0" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>{selectedDay ? `${MONTHS[month]} ${selectedDay}, ${year}` : 'Select a day'}</h3>
              </div>
            </div>
            {HOURS.map(h => (
              <div key={h} className="flex gap-4 mb-2">
                <div className="w-12 shrink-0 text-right text-xs mono pt-2" style={{ color: 'var(--text-tertiary)' }}>{h}:00</div>
                <div className="flex-1 min-h-[52px] rounded-lg" style={{ border: '1px solid rgba(255,255,255,0.04)', background: 'rgba(255,255,255,0.01)' }} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="w-64 shrink-0 flex flex-col" style={{ borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="px-4 py-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <SectionLabel>{selectedDay ? `${MONTHS[month]} ${selectedDay}` : 'Select a day'}</SectionLabel>
          {selectedDay && <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>{selectedTasks.length} tasks</p>}
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {selectedTasks.map(t => (
            <div key={t.id} className="flex items-start gap-2 p-2.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: t.done ? '#3ecf8e' : '#7c5cfc' }} />
              <span className="text-xs" style={{ color: t.done ? 'var(--text-tertiary)' : 'var(--text-secondary)', textDecoration: t.done ? 'line-through' : 'none' }}>{t.text}</span>
            </div>
          ))}
          {showAdd ? (
            <div className="p-2.5 rounded-lg" style={{ border: '1px solid rgba(124,92,252,0.3)' }}>
              <input autoFocus value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="New task…"
                className="w-full text-xs bg-transparent outline-none mb-2" style={{ color: 'var(--text-primary)' }}
                onKeyDown={e => { if (e.key === 'Enter') addTaskOnDay(); if (e.key === 'Escape') setShowAdd(false); }} />
              <div className="flex gap-2">
                <button onClick={() => setShowAdd(false)} className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Cancel</button>
                <button onClick={addTaskOnDay} disabled={!newTask.trim()} className="text-xs px-2 py-0.5 rounded" style={{ background: '#7c5cfc', color: '#fff' }}>Add</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowAdd(true)}
              className="flex items-center gap-2 w-full p-2.5 rounded-lg text-xs transition-all hover:bg-white/5"
              style={{ color: 'var(--text-tertiary)', border: '1px dashed rgba(255,255,255,0.08)' }}>
              <Plus size={12} /> Add task
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
