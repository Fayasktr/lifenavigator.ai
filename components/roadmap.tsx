'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Flag, LockKeyhole, MoveUpRight } from 'lucide-react';
import { phases, summarizeInterests, trackIds, tracks } from '@/lib/career';
import { useWorkspace } from '@/components/workspace';

export function Roadmap() {
  const { data, save, sync, canSave, message } = useWorkspace();
  const requestedTrack = useSearchParams().get('track');
  const router = useRouter();
  const leading = data.assessment ? summarizeInterests(data.assessment.answers).leading : [];
  const milestones = Object.entries(data.progress ?? {});
  const started = trackIds.filter((track) => milestones.some(([key, checked]) => checked && key.startsWith(`${track}-`)));
  const id = trackIds.find((track) => track === requestedTrack) ?? (leading.length === 1 ? leading[0] : undefined) ?? (started.length === 1 ? started[0] : undefined);
  const header = <div className="page-intro">
      <div><p className="eyebrow">Your next 12 months</p><h1>Career roadmap</h1><p className="page-lead">A practical project in each phase and a portfolio piece by the end.</p></div>
      <label className="field track-field">Career path<select value={id ?? ''} onChange={(event) => {
        const track = trackIds.find((track) => track === event.target.value);
        if (track) router.replace(`/roadmap?track=${track}`, { scroll: false });
      }}>
        <option value="" disabled>Choose a path</option>
        {trackIds.map((id) => <option value={id} key={id}>{tracks[id].title}{leading.length === 1 && leading[0] === id ? ' · Interest match' : ''}</option>)}
      </select></label>
    </div>;

  if (!id) return <section className="shell roadmap-page page-space">
    {header}
    <div className="panel result-panel">
      <h2>Pick a career path</h2>
      <p className="page-lead">{leading.length > 1 ? 'Your interests matched more than one path. Choose which roadmap to open.' : 'Choose a path above or take the interest assessment to find a starting point.'}</p>
      {!data.assessment && <div className="row-actions"><Link href="/assessment" className="button button-primary">Explore your interests <ArrowRight size={17} aria-hidden /></Link></div>}
    </div>
  </section>;

  const track = tracks[id];
  const completed = track.tasks.reduce((sum, tasks, phase) => sum + tasks.filter((_, task) => data.progress?.[`${id}-${phase}-${task}`]).length, 0);
  const total = track.tasks.flat().length;
  return <section className="shell roadmap-page page-space">
    {header}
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
            <input type="checkbox" checked={checked} disabled={!canSave} onChange={(event) => { void save({ progress: { [key]: event.target.checked } }); }} />
            <span className="check-mark">{checked && <Check size={14} aria-hidden />}</span><span>{label}</span>
          </label>;
        })}
      </section>)}
    </div>
    <div className="roadmap-footer">
      {data.assessment ? <Link className="text-action" href="/mentorship">Prepare for a mentor chat <MoveUpRight size={17} aria-hidden /></Link> : <Link className="text-action" href="/assessment">Find my career match <ArrowRight size={17} aria-hidden /></Link>}
      <small role="status"><LockKeyhole size={14} aria-hidden /> {sync === 'synced' ? 'Synced to your account' : sync === 'pending' ? 'Saving to your account…' : 'Offline. Reconnect to save changes.'}</small>
    </div>
    {message && <p className="muted" role="status">{message}</p>}
  </section>;
}
