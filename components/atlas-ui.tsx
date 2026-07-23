'use client';

import { type ReactNode, type CSSProperties } from 'react';

export function Badge({ label, color = '#7c5cfc', small }: { label: string; color?: string; small?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-md font-medium mono ${small ? 'px-1.5 py-px text-[10px]' : 'px-2 py-0.5 text-xs'}`}
      style={{ color, background: `${color}20`, border: `1px solid ${color}30` }}>
      {label}
    </span>
  );
}

export function StatusDot({ status }: { status: string }) {
  const map: Record<string, string> = {
    active: '#7c5cfc', complete: '#3ecf8e', upcoming: '#555568',
    review: '#f5a623', done: '#3ecf8e', high: '#ef4444',
    medium: '#f5a623', low: '#3ecf8e', none: '#555568',
  };
  const c = map[status] || '#555568';
  return (
    <span className="inline-block w-2 h-2 rounded-full shrink-0"
      style={{ background: c, boxShadow: status !== 'upcoming' && status !== 'none' ? `0 0 6px ${c}` : 'none' }} />
  );
}

export function ProgressBar({ value, color = '#7c5cfc', height = 4 }: { value: number; color?: string; height?: number }) {
  return (
    <div className="w-full rounded-full overflow-hidden" style={{ height, background: 'rgba(255,255,255,0.06)' }}>
      <div className="h-full rounded-full transition-all duration-700"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: `linear-gradient(90deg,${color},${color}cc)`, boxShadow: `0 0 8px ${color}60` }} />
    </div>
  );
}

export function Card({ children, className = '', style, onClick }: {
  children: ReactNode; className?: string; style?: CSSProperties; onClick?: () => void;
}) {
  return (
    <div onClick={onClick}
      className={`glass rounded-2xl p-5 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      style={style}>
      {children}
    </div>
  );
}

export function SectionLabel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-widest mono ${className}`} style={{ color: 'var(--text-tertiary)' }}>
      {children}
    </p>
  );
}

export function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange}
      className="w-11 h-6 rounded-full transition-all duration-200 relative shrink-0"
      style={{ background: on ? '#7c5cfc' : 'rgba(255,255,255,0.1)' }}>
      <div className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200"
        style={{ left: on ? 24 : 4 }} />
    </button>
  );
}

export function Btn({ children, onClick, variant = 'primary', size = 'md', disabled, className = '', style }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg'; disabled?: boolean; className?: string; style?: CSSProperties;
}) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2 text-sm', lg: 'px-5 py-2.5 text-sm' };
  const variants: Record<string, CSSProperties> = {
    primary: { background: '#7c5cfc', color: '#fff', boxShadow: '0 0 16px rgba(124,92,252,0.3)' },
    secondary: { background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.08)' },
    ghost: { background: 'transparent', color: 'var(--text-secondary)' },
    danger: { background: 'rgba(239,68,68,0.12)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.25)' },
  };
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${sizes[size]} ${className}`}
      style={{ ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

export function Input({ value, onChange, placeholder, type = 'text', className = '', autoFocus }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string; className?: string; autoFocus?: boolean;
}) {
  return (
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} autoFocus={autoFocus}
      className={`w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all ${className}`}
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
      onFocus={e => { e.target.style.borderColor = 'rgba(124,92,252,0.5)'; }}
      onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }} />
  );
}

export function Modal({ title, onClose, children, width = 480 }: {
  title: string; onClose: () => void; children: ReactNode; width?: number;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="glass-elevated rounded-2xl w-full max-h-[80vh] overflow-y-auto animate-fade-in-up"
        style={{ maxWidth: width, border: '1px solid rgba(255,255,255,0.12)' }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors" style={{ color: 'var(--text-tertiary)' }}>
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: {
  icon: ReactNode; title: string; description: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 text-center">
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(255,255,255,0.05)' }}>
        {icon}
      </div>
      <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>{title}</p>
      <p className="text-xs mb-4" style={{ color: 'var(--text-tertiary)' }}>{description}</p>
      {action}
    </div>
  );
}

const PRIORITY_COLORS: Record<string, string> = {
  high: '#ef4444', medium: '#f5a623', low: '#3ecf8e', none: '#555568',
};
export const priorityColor = (p: string) => PRIORITY_COLORS[p] || '#555568';
export const NODE_COLORS = ['#7c5cfc', '#5b8af7', '#3ecf8e', '#f5a623', '#ef4444', '#ec4899', '#06b6d4', '#9090a8'];
