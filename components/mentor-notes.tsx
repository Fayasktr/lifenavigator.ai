'use client';

import { Bookmark, MessagesSquare } from 'lucide-react';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace';

const prompts = [
  'What would make my portfolio stronger for this role?',
  'What should I focus on over the next three months?',
  'What do people often misunderstand about this career?',
];

export function MentorNotes() {
  const { data, save, sync, canSave, message } = useWorkspace();
  const [draft, setDraft] = useState<string>();
  const [saving, setSaving] = useState(false);
  const saved = data.mentorNotes ?? '';
  const text = draft ?? saved;
  return <section className="shell narrow page-space">
    <div className="step-icon peach"><MessagesSquare size={24} aria-hidden /></div>
    <h1 className="spaced-heading">Talk it through.</h1>
    <p className="page-lead">Prepare for a career conversation with someone whose work you respect.</p>
    <div className="panel notes-panel">
      <h2>Your conversation notes</h2>
      <p>Pick a question to get started, or write your own.</p>
      <div className="prompt-list">{prompts.map((prompt) => <button className="prompt" type="button" key={prompt} disabled={saving || text.includes(prompt) || text.length + prompt.length + (text.trim() ? 1 : 0) > 1500} onClick={() => setDraft([text.trim(), prompt].filter(Boolean).join('\n'))}>+ {prompt}</button>)}</div>
      <form onSubmit={async (event) => {
        event.preventDefault();
        if (!canSave || saving || text === saved) return;
        setSaving(true);
        try { if (await save({ mentorNotes: text })) setDraft(undefined); }
        finally { setSaving(false); }
      }}>
        <label className="field">Questions and notes<textarea value={text} rows={5} maxLength={1500} placeholder="What would you like help with?" readOnly={saving} onChange={(event) => setDraft(event.target.value)} /></label>
        <div className="assessment-actions"><small>{text.length} / 1500</small><button className="button button-primary" disabled={saving || text === saved || !canSave}><Bookmark size={17} aria-hidden /> Save notes</button></div>
      </form>
      <p role="status" className="muted">{message || (saving ? 'Saving notes…' : sync === 'offline' ? 'Offline. Reconnect to save changes.' : sync === 'synced' && text === saved && data.mentorNotes !== undefined ? 'Notes saved to your account.' : '')}</p>
    </div>
  </section>;
}
