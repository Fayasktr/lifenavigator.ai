'use client';

import { ArrowLeft, ArrowRight, Check, Compass } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { paces, questions, rankTracks, trackIds, tracks, type Assessment, type Pace, type TrackId } from '@/lib/career';
import { useWorkspace } from '@/components/workspace';

const draftKey = 'lifenavigator-v2:assessment-draft';
const questionCount = questions.length + 1;

export function AssessmentFlow() {
  const { data, ready, save, sync, message } = useWorkspace();
  const [answers, setAnswers] = useState<TrackId[]>([]);
  const [pace, setPace] = useState<Pace>();
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [completed, setCompleted] = useState<Assessment>();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const draft = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null');
      if (!draft || !Array.isArray(draft.answers)) return;
      const answers = draft.answers.filter((answer: TrackId) => trackIds.includes(answer)).slice(0, questions.length);
      setAnswers(answers);
      if (paces.includes(draft.pace)) setPace(draft.pace);
      setStep(Math.min(Number.isInteger(draft.step) ? Math.max(0, draft.step) : 0, answers.length));
      setEditing(true);
    } catch { /* The assessment still works without session storage. */ }
  }, []);

  function saveDraft(answers: TrackId[], pace: Pace | undefined, step: number) {
    try { sessionStorage.setItem(draftKey, JSON.stringify({ answers, pace, step })); }
    catch { /* Keep the current answers in memory. */ }
  }

  function goTo(step: number) {
    setStep(step);
    saveDraft(answers, pace, step);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function submit() {
    if (step < questions.length) return goTo(step + 1);
    if (!pace || answers.length !== questions.length) return;
    const assessment = { answers, pace };
    save({ assessment });
    setCompleted(assessment);
    setEditing(false);
    requestAnimationFrame(() => heading.current?.focus());
    try { sessionStorage.removeItem(draftKey); } catch { /* Ignore unavailable storage. */ }
  }

  const result = !editing && (completed || data.assessment);
  if (!ready || sync === 'loading') return <section className="shell narrow page-space"><p role="status">Loading your assessment…</p></section>;
  if (result) {
    const [best, alternate] = rankTracks(result.answers);
    return <section className="shell narrow page-space">
      <div className="panel result-panel">
        <div className="step-icon violet"><Compass size={23} aria-hidden /></div>
        <p className="eyebrow">Your top career direction</p>
        <h1 tabIndex={-1} ref={heading}>{tracks[best].title}</h1>
        <p className="page-lead">{tracks[best].summary}</p>
        <div className="result-note"><strong>Also worth exploring</strong><span>{tracks[alternate].title}</span></div>
        <div className="row-actions"><Link className="button button-primary" href="/roadmap">Open my roadmap <ArrowRight size={18} aria-hidden /></Link>
          <button className="button button-outline" onClick={() => { setEditing(true); setCompleted(undefined); setAnswers([]); setPace(undefined); setStep(0); saveDraft([], undefined, 0); requestAnimationFrame(() => heading.current?.focus()); }}>Retake assessment</button></div>
        {message && <p role="status" className="muted">{message}</p>}
      </div>
    </section>;
  }

  const isPace = step === questions.length;
  const choices = isPace ? paces.map((option) => [option, option] as const) : trackIds.map((id) => [id, questions[step].options[id]] as const);
  const selected = isPace ? pace : answers[step];
  return <section className="shell narrow page-space">
    <div className="progress-label"><span>Career assessment</span><span>{step + 1} of {questionCount}</span></div>
    <progress className="progress" aria-label="Assessment progress" value={step + 1} max={questionCount} />
    <div className="panel assessment-panel">
      <h1 ref={heading} tabIndex={-1}>{isPace ? 'How much time can you set aside each week?' : questions[step].title}</h1>
      <fieldset className="choices">
        <legend className="sr-only">Choose one answer</legend>
        {choices.map(([value, label]) => <label className={selected === value ? 'choice selected' : 'choice'} key={value}>
          <input type="radio" name={`question-${step}`} value={value} checked={selected === value} onChange={() => {
            if (isPace) { setPace(value as Pace); saveDraft(answers, value as Pace, step); }
            else { const next = [...answers]; next[step] = value as TrackId; setAnswers(next); saveDraft(next, pace, step); }
          }} />
          <span className="radio-mark">{selected === value && <Check size={14} aria-hidden />}</span><span>{label}</span>
        </label>)}
      </fieldset>
      <div className="assessment-actions">
        <button type="button" className="button button-outline" onClick={() => goTo(step - 1)} disabled={!step}><ArrowLeft size={17} aria-hidden /> Back</button>
        <button type="button" className="button button-primary" onClick={submit} disabled={!selected || sync === 'error'}>{isPace ? 'See my results' : 'Continue'} <ArrowRight size={18} aria-hidden /></button>
      </div>
      {sync === 'error' && <p className="muted" role="status">Cloud storage is unavailable. You can sign out from <Link href="/account">Account</Link> to finish as a guest.</p>}
    </div>
  </section>;
}
