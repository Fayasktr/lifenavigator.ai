'use client';

import { ArrowLeft, ArrowRight, Check, Compass } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { assessmentArea, assessmentQuestion, assessmentQuestionCount, careerAreas, isAssessmentAnswer, isCareerArea, isWeeklyHours, maxWeeklyHours, minWeeklyHours, parseWeeklyHours, summarizeInterests, tracks, type CareerArea, type TrackId } from '@/lib/career';
import { useWorkspace } from '@/components/workspace';
import { CareerEvaluation } from '@/components/career-evaluation';
import { assessmentFingerprint } from '@/lib/career-evaluation-report';

const questionCount = assessmentQuestionCount + 1;
const areaIds = Object.keys(careerAreas) as CareerArea[];

export function AssessmentFlow() {
  const { data, user, save, canSave, message } = useWorkspace();
  const [area, setArea] = useState<CareerArea>();
  const [answers, setAnswers] = useState<TrackId[]>([]);
  const [weeklyHours, setWeeklyHours] = useState('');
  const pace = parseWeeklyHours(weeklyHours);
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const draftKey = user && `lifenavigator:assessment-v4:${user.uid}`;
  const legacyDraftKey = user && `lifenavigator:assessment-v3:${user.uid}`;

  useEffect(() => {
    try {
      if (!draftKey || !legacyDraftKey) return;
      const current = sessionStorage.getItem(draftKey);
      const draft = JSON.parse(current ?? sessionStorage.getItem(legacyDraftKey) ?? 'null');
      if (!draft || !Array.isArray(draft.answers) || draft.answers.length > assessmentQuestionCount) return;
      const savedArea = current ? draft.area : 'technology';
      if (savedArea === null ? draft.answers.length > 0
        : !isCareerArea(savedArea) || !draft.answers.every((answer: unknown) => isAssessmentAnswer(answer, savedArea))) return;
      setArea(savedArea ?? undefined);
      setAnswers(draft.answers);
      if (isWeeklyHours(draft.pace)) setWeeklyHours(String(draft.pace));
      setStep(Math.min(Number.isInteger(draft.step) ? Math.max(0, draft.step) : 0, draft.answers.length));
      setEditing(true);
    } catch { /* The assessment still works without session storage. */ }
    finally { setDraftReady(true); }
  }, [draftKey, legacyDraftKey]);

  function saveDraft(area: CareerArea | undefined, answers: TrackId[], pace: number | undefined, step: number) {
    if (!draftKey) return;
    try { sessionStorage.setItem(draftKey, JSON.stringify({ area: area ?? null, answers, pace, step })); }
    catch { /* Keep the current answers in memory. */ }
  }

  function clearDraft() {
    try {
      if (draftKey) sessionStorage.removeItem(draftKey);
      if (legacyDraftKey) sessionStorage.removeItem(legacyDraftKey);
    } catch { /* The saved result is still available. */ }
  }

  function goTo(step: number) {
    if (step < 0) return startAssessment();
    setStep(step);
    saveDraft(area, answers, pace, step);
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function submit() {
    if (step < assessmentQuestionCount) return goTo(step + 1);
    if (!area || !pace || answers.length !== assessmentQuestionCount || !canSave || saving) return;
    setSaving(true);
    setEditing(true);
    const saved = await save({ assessment: { answers, pace } });
    setSaving(false);
    if (!saved) return;
    setEditing(false);
    requestAnimationFrame(() => heading.current?.focus());
    clearDraft();
  }

  function startAssessment(area?: CareerArea) {
    setEditing(true);
    setArea(area);
    setAnswers([]);
    setWeeklyHours('');
    setStep(0);
    saveDraft(area, [], undefined, 0);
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
        <p className="eyebrow">Your interests · {careerAreas[assessmentArea(result.answers)].title}</p>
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
          <button className="button button-outline" onClick={() => startAssessment()}>Retake assessment</button></div>
        <p className="muted">Your choices suggest a starting point among the paths you compared.</p>
        {message && <p role="status" className="muted">{message}</p>}
      </div>
      {user && <CareerEvaluation key={`${user.uid}:${assessmentFingerprint(result)}`} assessment={result} user={user} />}
    </section>;
  }

  if (!area) return <section className="shell narrow page-space">
    <div className="panel assessment-panel">
      <p className="eyebrow">Career interests</p>
      <h1 ref={heading} tabIndex={-1}>What would you like to explore?</h1>
      <p className="page-lead">Choose an area to compare the kinds of work you might enjoy.</p>
      <div className="choices">
        {areaIds.map((id) => <button key={id} className="choice career-area" type="button" onClick={() => startAssessment(id)}>
          <span><strong>{careerAreas[id].title}</strong><span>{careerAreas[id].description}</span></span>
          <ArrowRight size={18} aria-hidden />
        </button>)}
      </div>
      {editing && data.assessment && <div className="row-actions"><button className="button button-outline" onClick={() => {
        clearDraft();
        setEditing(false);
        requestAnimationFrame(() => heading.current?.focus());
      }}>Back to saved result</button></div>}
    </div>
  </section>;

  const question = step < assessmentQuestionCount ? assessmentQuestion(area, step) : undefined;
  const isPace = !question;
  const selected = isPace ? pace : answers[step];
  const invalidHours = weeklyHours !== '' && pace === undefined;
  return <section className="shell narrow page-space">
    <div className="progress-label"><span>{careerAreas[area].title}</span><span>{step + 1} of {questionCount}</span></div>
    <progress className="progress" aria-label="Assessment progress" value={step + 1} max={questionCount} />
    <div className="panel assessment-panel">
      <h1 ref={heading} tabIndex={-1}>{question?.title ?? 'How many hours can you study each week?'}</h1>
      <p className="page-lead">{isPace ? 'This sets your study pace. It doesn’t change your career suggestions.' : 'Pick the task you’d most like to try.'}</p>
      {question ? <fieldset className="choices" disabled={saving}>
        <legend className="sr-only">Choose one answer</legend>
        {question.choices.map(({ value, label }) => <label className={selected === value ? 'choice selected' : 'choice'} key={value}>
          <input type="radio" name={`question-${step}`} value={value} checked={selected === value} onChange={() => {
            const next = [...answers];
            next[step] = value;
            setAnswers(next);
            saveDraft(area, next, pace, step);
          }} />
          <span className="radio-mark">{selected === value && <Check size={14} aria-hidden />}</span><span>{label}</span>
        </label>)}
      </fieldset> : <>
        <label className="field weekly-hours-field">Hours per week
          <input type="number" inputMode="numeric" min={minWeeklyHours} max={maxWeeklyHours} step={1}
            value={weeklyHours} disabled={saving} required aria-invalid={invalidHours}
            aria-describedby="weekly-hours-help" onChange={(event) => {
              const next = event.currentTarget.value;
              setWeeklyHours(next);
              saveDraft(area, answers, parseWeeklyHours(next), step);
            }} />
        </label>
        <p id="weekly-hours-help" className={invalidHours ? 'weekly-hours-error' : 'muted'} aria-live="polite">
          {invalidHours ? 'Enter a whole number from 1 to 8.' : 'Type a number from 1 to 8.'}
        </p>
      </>}
      <div className="assessment-actions">
        <button type="button" className="button button-outline" onClick={() => goTo(step - 1)} disabled={saving}><ArrowLeft size={17} aria-hidden /> {step ? 'Back' : 'Change area'}</button>
        <button type="button" className="button button-primary" onClick={submit} disabled={!selected || saving || (isPace && !canSave)}>{saving ? 'Saving…' : isPace ? 'See my results' : 'Continue'} <ArrowRight size={18} aria-hidden /></button>
      </div>
      {message && <p className="muted" role="status">{message}</p>}
      {isPace && !canSave && !message && !saving && <p className="muted" role="status">Reconnect to save your results. Your answers are kept in this tab.</p>}
    </div>
  </section>;
}
