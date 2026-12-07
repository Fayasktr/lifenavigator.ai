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
  const { data, ready, save, sync, message, user } = useWorkspace();
  const [draft, setDraft] = useState<{ owner: string; value: string }>();
  const owner = user?.uid ?? 'guest';
  const saved = data.mentorNotes ?? '';
  const text = draft?.owner === owner ? draft.value : saved;
  if (!ready || sync === 'loading') return <section className="shell narrow page-space"><p role="status">Loading your notes…</p></section>;
  return <section className="shell narrow page-space">
    <div className="step-icon peach"><MessagesSquare size={24} aria-hidden /></div>
    <h1 className="spaced-heading">Talk it through.</h1>
    <p className="page-lead">Prepare for a career conversation with someone whose work you respect.</p>
    <div className="panel notes-panel">
      <h2>Your conversation notes</h2>
      <p>Pick a question to get started, or write your own.</p>
      <div className="prompt-list">{prompts.map((prompt) => <button className="prompt" type="button" key={prompt} disabled={text.includes(prompt) || text.length + prompt.length + (text.trim() ? 1 : 0) > 1500} onClick={() => setDraft({ owner, value: [text.trim(), prompt].filter(Boolean).join('\n') })}>+ {prompt}</button>)}</div>
      <form onSubmit={(event) => { event.preventDefault(); save({ mentorNotes: text }); }}>
        <label className="field">Questions and notes<textarea value={text} rows={5} maxLength={1500} placeholder="What would you like help with?" onChange={(event) => setDraft({ owner, value: event.target.value })} /></label>
        <div className="assessment-actions"><small>{text.length} / 1500</small><button className="button button-primary" disabled={text === saved || sync === 'error'}><Bookmark size={17} aria-hidden /> Save notes</button></div>
      </form>
      <p role="status" className="muted">{message || (sync === 'pending' ? 'Saving…' : text === saved && saved ? 'Notes saved.' : '')}</p>
    </div>
  </section>;
}
