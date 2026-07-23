'use client';

import { useState } from 'react';
import { Bug, Lightbulb, MessageCircle, Send, CheckCircle, ArrowLeft } from 'lucide-react';
import { Card, SectionLabel, Btn, Input } from '@/components/atlas-ui';
import { useAtlas } from '@/store/atlas-store';
import { trackEvent } from '@/lib/analytics';
import type { FeedbackSubmission } from '@/types';

const TYPES = [
  { id: 'bug' as const, label: 'Report Bug', icon: <Bug size={16} />, color: '#ef4444', desc: 'Something not working right?' },
  { id: 'feature' as const, label: 'Suggest Feature', icon: <Lightbulb size={16} />, color: '#f5a623', desc: 'Have an idea to improve Atlas OS?' },
  { id: 'support' as const, label: 'Contact Support', icon: <MessageCircle size={16} />, color: '#5b8af7', desc: 'Need help with something?' },
];

export default function Feedback() {
  const [selectedType, setSelectedType] = useState<'bug' | 'feature' | 'support' | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const { addActivity } = useAtlas();

  const handleSubmit = () => {
    if (!title.trim() || !description.trim()) return;
    const submission: FeedbackSubmission = {
      id: `fb-${Date.now()}`,
      type: selectedType || 'bug',
      title: title.trim(),
      description: description.trim(),
      email: email.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    const stored = JSON.parse(localStorage.getItem('atlas-feedback') || '[]');
    stored.push(submission);
    localStorage.setItem('atlas-feedback', JSON.stringify(stored));
    addActivity('project', `Feedback submitted: "${title.trim()}"`);
    trackEvent('feedback_submitted', { type: selectedType || 'bug' });
    setSubmitted(true);
    setTitle('');
    setDescription('');
    setEmail('');
  };

  if (submitted) {
    return (
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-8">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto" style={{ background: 'rgba(62,207,142,0.12)' }}>
            <CheckCircle size={28} style={{ color: '#3ecf8e' }} />
          </div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Thank You!</h2>
          <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
            Your feedback has been received. We review every submission to make Atlas OS better.
          </p>
          <Btn variant="secondary" onClick={() => { setSubmitted(false); setSelectedType(null); }}>
            Send Another
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-5 max-w-2xl mx-auto">
      <div>
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>Feedback</h2>
        <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>Help shape Atlas OS — every submission is read</p>
      </div>

      {!selectedType ? (
        <div className="grid gap-3">
          {TYPES.map(t => (
            <button key={t.id} onClick={() => { setSelectedType(t.id); trackEvent('feedback_type_selected', { type: t.id }); }}
              className="flex items-center gap-4 p-5 rounded-2xl text-left transition-all hover:scale-[1.01]"
              style={{ background: `${t.color}08`, border: `1px solid ${t.color}20` }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${t.color}15` }}>
                <span style={{ color: t.color }}>{t.icon}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{t.label}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{t.desc}</p>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <button onClick={() => setSelectedType(null)} className="p-1.5 rounded-lg hover:bg-white/5 transition-all" style={{ color: 'var(--text-tertiary)' }}>
              <ArrowLeft size={14} />
            </button>
            <div>
              <SectionLabel>{TYPES.find(t => t.id === selectedType)?.label}</SectionLabel>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{TYPES.find(t => t.id === selectedType)?.desc}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Title</label>
              <Input value={title} onChange={setTitle} placeholder={selectedType === 'bug' ? 'Brief description of the issue' : selectedType === 'feature' ? 'Your feature idea' : 'How can we help?'} className="mt-1" autoFocus />
            </div>
            <div>
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)}
                placeholder={selectedType === 'bug' ? 'Steps to reproduce, expected vs actual behavior, screenshots...' : selectedType === 'feature' ? 'Describe your idea and how it would help you...' : 'What are you trying to do? What have you tried?'}
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none mt-1"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} rows={5} />
            </div>
            <div>
              <label className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>Email (optional)</label>
              <Input value={email} onChange={setEmail} placeholder="so we can follow up" type="email" className="mt-1" />
            </div>
            <div className="flex justify-end pt-2">
              <Btn onClick={handleSubmit} disabled={!title.trim() || !description.trim()}>
                <Send size={12} /> Submit
              </Btn>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
