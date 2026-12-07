'use client';

import { ArrowLeft, ArrowRight, Check, Compass } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { paces, questions, summarizeInterests, trackIds, tracks, type Pace, type TrackId } from '@/lib/career';
import { useWorkspace } from '@/components/workspace';

const questionCount = questions.length + 1;

export function AssessmentFlow() {
  const { data, user, save, canSave, message } = useWorkspace();
  const [answers, setAnswers] = useState<TrackId[]>([]);
  const [pace, setPace] = useState<Pace>();
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const draftKey = user && `lifenavigator:assessment-v3:${user.uid}`;

  useEffect(() => {
    try {
      if (!draftKey) return;
      const draft = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null');
      if (!draft || !Array.isArray(draft.answers) || draft.answers.length > questions.length ||
        !draft.answers.every((answer: TrackId) => trackIds.includes(answer))) return;
      setAnswers(draft.answers);
      if (paces.includes(draft.pace)) setPace(draft.pace);
      setStep(Math.min(Number.isInteger(draft.step) ? Math.max(0, draft.step) : 0, draft.answers.length));
      setEditing(true);
    } catch { /* The assessment still works without session storage. */ }
    finally { setDraftReady(true); }
  }, [draftKey]);

  function saveDraft(answers: TrackId[], pace: Pace | undefined, step: number) {
    if (!draftKey) return;
    try { sessionStorage.setItem(draftKey, JSON.stringify({ answers, pace, step })); }
    catch { /* Keep the current answers in memory. */ }
  }

  function goTo(step: number) {
    setStep(step);
    saveDraft(answers, pace, step);
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function submit() {
    if (step < questions.length) return goTo(step + 1);
    if (!pace || answers.length !== questions.length || !canSave || saving) return;
    setSaving(true);
    setEditing(true);
    const saved = await save({ assessment: { answers, pace } });
    setSaving(false);
    if (!saved) return;
    setEditing(false);
    requestAnimationFrame(() => heading.current?.focus());
    try { if (draftKey) sessionStorage.removeItem(draftKey); } catch { /* Ignore unavailable storage. */ }
  }

  function retake() {
    setEditing(true);
    setAnswers([]);
    setPace(undefined);
    setStep(0);
    saveDraft([], undefined, 0);
    requestAnimationFrame(() => heading.current?.focus());
  }

  if (!draftReady) return <section className="shell narrow page-space"><p role="status">Loading your assessment…</p></section>;

  const result = !editing && data.assessment;
  if (result) {
    const { leading, close, counts } = summarizeInterests(result.answers);
    const [first] = leading;
    const best = leading.length === 1 ? first : undefined;
    const choicesLabel = (id: TrackId) => `${counts[id]} of ${result.answers.length} picks`;
    return <section className="shell narrow page-space">
      <div className="panel result-panel">
        <div className="step-icon violet"><Compass size={23} aria-hidden /></div>
        <p className="eyebrow">Your career interests</p>
        <h1 tabIndex={-1} ref={heading}>{best ? tracks[best].title : 'Your leading paths are tied'}</h1>
        <p className="page-lead">{best ? tracks[best].summary : 'You chose activities from these paths equally often. Try a small project from each to see what feels engaging.'}</p>
        {best && <p className="muted">{choicesLabel(best)} pointed to this path.</p>}
        {!best && <div className="result-note"><strong>Equally selected</strong>
          {leading.map((id) => <span key={id}><Link className="text-action" href={`/roadmap?track=${id}`}>{tracks[id].title}</Link> · {choicesLabel(id)}</span>)}
        </div>}
        {close.length > 0 && <div className="result-note"><strong>Only one pick behind</strong>
          {close.map((id) => <span key={id}><Link className="text-action" href={`/roadmap?track=${id}`}>{tracks[id].title}</Link> · {choicesLabel(id)}</span>)}
        </div>}
        <div className="row-actions"><Link className="button button-primary" href={best ? `/roadmap?track=${best}` : '/roadmap'}>{best ? 'Open roadmap' : 'Compare roadmaps'} <ArrowRight size={18} aria-hidden /></Link>
          <button className="button button-outline" onClick={retake}>Retake assessment</button></div>
        <p className="muted">Use your result as a starting point for exploring work you might enjoy.</p>
        {message && <p role="status" className="muted">{message}</p>}
      </div>
    </section>;
  }

  const isPace = step === questions.length;
  const choices = isPace ? paces.map((option) => [option, option] as const) : trackIds.map((_, position) => {
    const id = trackIds[(position + step) % trackIds.length];
    return [id, questions[step].options[id]] as const;
  });
  const selected = isPace ? pace : answers[step];
  return <section className="shell narrow page-space">
    <div className="progress-label"><span>Career assessment</span><span>{step + 1} of {questionCount}</span></div>
    <progress className="progress" aria-label="Assessment progress" value={step + 1} max={questionCount} />
    <div className="panel assessment-panel">
      <h1 ref={heading} tabIndex={-1}>{isPace ? 'How much time can you set aside each week?' : questions[step].title}</h1>
      <p className="page-lead">{isPace ? 'This sets your study pace. Your career suggestions come from the previous choices.' : 'Pick the task you’d most like to try.'}</p>
      <fieldset className="choices" disabled={saving}>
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
        <button type="button" className="button button-outline" onClick={() => goTo(step - 1)} disabled={!step || saving}><ArrowLeft size={17} aria-hidden /> Back</button>
        <button type="button" className="button button-primary" onClick={submit} disabled={!selected || saving || (isPace && !canSave)}>{saving ? 'Saving…' : isPace ? 'See my results' : 'Continue'} <ArrowRight size={18} aria-hidden /></button>
      </div>
      {message && <p className="muted" role="status">{message}</p>}
      {isPace && !canSave && !message && !saving && <p className="muted" role="status">Reconnect to save your results. Your answers are kept in this tab.</p>}
    </div>
  </section>;
}
