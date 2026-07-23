'use client';

import { useState } from 'react';
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { Btn } from '@/components/atlas-ui';

type AuthMode = 'login' | 'register' | 'forgot';

export default function AuthScreen() {
  const { login, register, forgotPassword, loginError, registerError, isLoading, clearErrors } = useAuthStore();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [sent, setSent] = useState(false);
  const [localError, setLocalError] = useState('');

  const error = localError || (mode === 'login' ? loginError : registerError);

  const handleSubmit = async () => {
    setLocalError('');
    clearErrors();
    if (mode === 'forgot') {
      if (!email.trim()) { setLocalError('Enter your email address'); return; }
      const ok = await forgotPassword(email);
      if (ok) setSent(true);
      return;
    }
    if (mode === 'register' && !name.trim()) { setLocalError('Enter your name'); return; }
    if (!email.trim() || !password.trim()) { setLocalError('Fill in all fields'); return; }

    if (mode === 'login') {
      await login(email, password);
    } else {
      const ok = await register(name, email, password);
      if (ok) setSent(true);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center relative overflow-hidden mesh-bg"
      style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 40%, rgba(124,92,252,0.08) 0%, transparent 70%), var(--surface-0)' }}>
      <div className="absolute top-8 left-8 flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c5cfc, #5b8af7)' }}>
          <span className="text-[10px] font-bold text-white">A</span>
        </div>
        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Atlas OS</span>
      </div>

      <div className="w-full max-w-sm px-4">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'linear-gradient(135deg, #7c5cfc20, #5b8af720)', border: '1px solid rgba(124,92,252,0.2)' }}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c5cfc, #5b8af7)' }}>
              <span className="text-xs font-bold text-white">A</span>
            </div>
          </div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            {mode === 'login' && 'Welcome back'}
            {mode === 'register' && 'Create account'}
            {mode === 'forgot' && 'Reset password'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>
            {mode === 'login' && 'Sign in to continue to Atlas OS'}
            {mode === 'register' && 'Start your productivity journey'}
            {mode === 'forgot' && "We'll send you a reset link"}
          </p>
        </div>

        <div className="glass rounded-2xl p-6 space-y-3" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          {mode === 'register' && (
            <div>
              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Name</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Alex Kim"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm outline-none transition-all"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,92,252,0.5)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }} />
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Email</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
              <input value={email} onChange={e => setEmail(e.target.value)} placeholder="alex@atlas.os" type="email"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm outline-none transition-all"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
                onFocus={e => { e.target.style.borderColor = 'rgba(124,92,252,0.5)'; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }} />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
                <input value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" type={showPw ? 'text' : 'password'}
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl text-sm outline-none transition-all"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(124,92,252,0.5)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }} />
                <button onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }}>
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
              {mode === 'login' && (
                <button onClick={() => { setMode('forgot'); setLocalError(''); clearErrors(); }} className="text-xs mt-1.5 hover:underline"
                  style={{ color: 'var(--text-tertiary)' }}>
                  Forgot password?
                </button>
              )}
            </div>
          )}

          {error && (
            <p className="text-xs font-medium" style={{ color: '#ef4444' }}>{error}</p>
          )}

          {sent && (
            <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(62,207,142,0.1)', color: '#3ecf8e', border: '1px solid rgba(62,207,142,0.2)' }}>
              {mode === 'register' ? 'Account created! Check your email for the confirmation link.' : `Reset link sent to ${email}. Check your inbox.`}
            </div>
          )}

          <Btn onClick={handleSubmit} disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 size={14} className="animate-spin" /> : <ArrowRight size={14} />}
            {mode === 'login' && 'Sign In'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Send Reset Link'}
          </Btn>
        </div>

        <div className="text-center mt-4">
          <button onClick={() => { setMode(mode === 'login' ? 'register' : mode === 'register' ? 'login' : 'login'); setLocalError(''); clearErrors(); setSent(false); }}
            className="text-xs font-medium hover:underline" style={{ color: 'var(--text-tertiary)' }}>
            {mode === 'login' && "Don't have an account? Sign up"}
            {mode === 'register' && 'Already have an account? Sign in'}
            {mode === 'forgot' && 'Back to sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
