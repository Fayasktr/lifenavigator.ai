'use client';

import Link from 'next/link';
import { ArrowRight, Check, Flag, LockKeyhole, MoveUpRight } from 'lucide-react';
import { useState } from 'react';
import { phases, rankTracks, trackIds, tracks, type TrackId } from '@/lib/career';
import { useWorkspace } from '@/components/workspace';

export function Roadmap() {
  const { data, ready, save, sync, message } = useWorkspace();
  const [selected, setSelected] = useState<TrackId>();
  const best = data.assessment ? rankTracks(data.assessment.answers)[0] : undefined;
  const id = selected ?? best ?? 'engineering';
  const track = tracks[id];
  const completed = track.tasks.reduce((sum, tasks, phase) => sum + tasks.filter((_, task) => data.progress?.[`${id}-${phase}-${task}`]).length, 0);
  const total = track.tasks.flat().length;
  if (!ready || sync === 'loading') return <section className="shell narrow page-space"><p role="status">Loading your roadmap…</p></section>;
  return <section className="shell roadmap-page page-space">
    <div className="page-intro">
      <div><p className="eyebrow">Your next 12 months</p><h1>Career roadmap</h1><p className="page-lead">A practical project in each phase and a portfolio piece by the end.</p></div>
      <label className="field track-field">Career path<select value={id} onChange={(event) => setSelected(event.target.value as TrackId)}>
        {trackIds.map((id) => <option value={id} key={id}>{tracks[id].title}{best === id ? ' · Top match' : ''}</option>)}
      </select></label>
    </div>
    <div className="roadmap-banner">
      <div className="step-icon violet"><Flag size={22} aria-hidden /></div>
      <div><h2>{track.title}</h2><p>{track.project}</p>{data.assessment && <p className="pace">Your study pace · {data.assessment.pace} a week</p>}</div>
    </div>
    <div className="progress-label"><span>Your progress</span><span>{completed} of {total} milestones</span></div>
    <progress className="progress" aria-label="Roadmap progress" value={completed} max={total} />
    <div className="roadmap-grid">
      {phases.map((phase, phaseIndex) => <section className="panel phase" key={phase.title}>
        <p className="eyebrow">{phase.months}</p><h2>{phase.title}</h2>
        {track.tasks[phaseIndex].map((label, taskIndex) => {
          const key = `${id}-${phaseIndex}-${taskIndex}`;
          const checked = data.progress?.[key] ?? false;
          return <label className="task" key={key}>
            <input type="checkbox" checked={checked} disabled={sync === 'error'} onChange={(event) => save({ progress: { [key]: event.target.checked } })} />
            <span className="check-mark">{checked && <Check size={14} aria-hidden />}</span><span>{label}</span>
          </label>;
        })}
      </section>)}
    </div>
    <div className="roadmap-footer">
      {data.assessment ? <Link className="text-action" href="/mentorship">Prepare for a mentor chat <MoveUpRight size={17} aria-hidden /></Link> : <Link className="text-action" href="/assessment">Find my career match <ArrowRight size={17} aria-hidden /></Link>}
      <small><LockKeyhole size={14} aria-hidden /> {sync === 'synced' ? 'Saved to your account' : sync === 'pending' ? 'Saving to your account…' : sync === 'offline' ? 'Offline. Changes sync when you reconnect.' : sync === 'error' ? 'Cloud sync unavailable' : 'Saved in this browser'}</small>
    </div>
    {message && <p className="muted" role="status">{message}</p>}
  </section>;
}
