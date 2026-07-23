'use client';

import { useState, useEffect } from 'react';
import { Play, Pause, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';
import { useAtlas } from '@/store/atlas-store';

export default function FocusScreen() {
  const { tasks, goals, addActivity } = useAtlas();
  const TOTAL = 25 * 60;
  const [timeLeft, setTimeLeft] = useState(TOTAL);
  const [running, setRunning] = useState(false);
  const [session, setSession] = useState(1);
  const [muted, setMuted] = useState(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');

  const todayTask = tasks.find(t => t.section === 'today' && !t.done);
  const goal = goals[0];

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          setRunning(false);
          if (mode === 'work') {
            addActivity('focus', `Completed session ${session}/4`);
            setSession(s => Math.min(s + 1, 4)); setMode('break'); return 5 * 60;
          } else { setMode('work'); return TOTAL; }
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode]);

  const reset = () => { setRunning(false); setTimeLeft(mode === 'work' ? TOTAL : 5 * 60); };
  const skip = () => {
    setRunning(false);
    if (mode === 'work') { setSession(s => Math.min(s + 1, 4)); setMode('break'); setTimeLeft(5 * 60); }
    else { setMode('work'); setTimeLeft(TOTAL); }
  };

  const totalTime = mode === 'work' ? TOTAL : 5 * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const secs = String(timeLeft % 60).padStart(2, '0');
  const circumference = 2 * Math.PI * 90;

  return (
    <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(124,92,252,0.07) 0%, transparent 70%), var(--surface-0)' }}>
      <div className="absolute top-6 flex items-center gap-3">
        {(['work', 'break'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); reset(); }}
            className="px-4 py-1.5 rounded-full text-xs font-medium capitalize transition-all"
            style={{ background: mode === m ? 'rgba(124,92,252,0.2)' : 'rgba(255,255,255,0.04)', color: mode === m ? '#c4b5fd' : 'var(--text-tertiary)', border: mode === m ? '1px solid rgba(124,92,252,0.4)' : '1px solid transparent' }}>
            {m === 'work' ? '🎯 Deep Work' : '☕ Break'}
          </button>
        ))}
      </div>

      <div className="absolute top-16 flex items-center gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="w-1.5 h-1.5 rounded-full transition-all"
            style={{ background: i < session - 1 ? '#7c5cfc' : i === session - 1 ? (running ? '#7c5cfc' : 'rgba(124,92,252,0.5)') : 'rgba(255,255,255,0.1)' }} />
        ))}
        <span className="text-xs mono ml-2" style={{ color: 'var(--text-tertiary)' }}>Session {Math.min(session, 4)}/4</span>
      </div>

      <div className="relative mb-10">
        <svg width="220" height="220" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="110" cy="110" r="90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
          <circle cx="110" cy="110" r="90" fill="none"
            stroke={mode === 'break' ? '#3ecf8e' : running ? '#7c5cfc' : 'rgba(124,92,252,0.35)'}
            strokeWidth="6" strokeLinecap="round" strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress / 100)}
            style={{ transition: 'stroke-dashoffset 0.5s linear, stroke 0.3s', filter: running ? `drop-shadow(0 0 10px ${mode === 'break' ? 'rgba(62,207,142,0.5)' : 'rgba(124,92,252,0.5)'})` : 'none' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-6xl font-bold mono" style={{ color: 'var(--text-primary)', letterSpacing: '-0.05em' }}>{mins}:{secs}</div>
          <div className="text-xs mono mt-2" style={{ color: mode === 'break' ? '#3ecf8e' : (running ? '#7c5cfc' : 'var(--text-tertiary)') }}>
            {mode === 'break' ? 'BREAK' : (running ? 'FOCUSING' : 'READY')}
          </div>
        </div>
      </div>

      {todayTask && (
        <div className="max-w-md w-full px-4 mb-8">
          <div className="glass rounded-2xl p-5 text-center" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <p className="text-xs mono mb-2" style={{ color: 'var(--text-tertiary)' }}>CURRENT TASK</p>
            <p className="text-base font-medium" style={{ color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{todayTask.text}</p>
            {goal && <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>{goal.title}</p>}
          </div>
        </div>
      )}

      <div className="flex items-center gap-4">
        <button onClick={reset} className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/10"
          style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>↺</button>
        <button onClick={() => setRunning(r => !r)} className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200"
          style={{ background: running ? 'rgba(124,92,252,0.15)' : (mode === 'break' ? '#3ecf8e' : '#7c5cfc'), border: running ? '1px solid rgba(124,92,252,0.4)' : 'none', boxShadow: running ? 'none' : `0 0 40px ${mode === 'break' ? 'rgba(62,207,142,0.3)' : 'rgba(124,92,252,0.4)'}`, color: '#fff' }}>
          {running ? <Pause size={22} /> : <Play size={22} style={{ marginLeft: 2 }} />}
        </button>
        <button onClick={skip} className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/10"
          style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}><SkipForward size={16} /></button>
      </div>

      <div className="absolute bottom-6 left-0 right-0 flex justify-center">
        <div className="glass rounded-xl px-4 py-2.5 flex items-center gap-3" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          <Music size={13} style={{ color: '#7c5cfc' }} />
          <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>Brian Eno — Music for Airports</span>
          {running && (
            <div className="flex items-end gap-0.5 h-4">
              {[3, 5, 2, 6, 4, 3, 5].map((h, i) => <div key={i} className="w-0.5 rounded-full" style={{ height: `${h}px`, background: '#7c5cfc', animation: `pulse-glow 1s ${i * 0.15}s infinite` }} />)}
            </div>
          )}
          <button onClick={() => setMuted(m => !m)} style={{ color: muted ? 'var(--text-tertiary)' : 'var(--text-secondary)' }}>
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
        </div>
      </div>
    </div>
  );
}
