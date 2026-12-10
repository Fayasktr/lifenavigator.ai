'use client';

import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { assessmentArea, assessmentQuestion, summarizeInterests, tracks, type Assessment } from '@/lib/career';
import { assessmentFingerprint, careerMapVersion, isCareerEvaluationReport, type CareerEvaluationReport } from '@/lib/career-evaluation-report';

const messages: Record<string, string> = {
  not_configured: 'AI evaluation is currently unavailable. Your interest result is ready above.',
  assessment_required: 'Save your assessment before asking for an AI evaluation.',
  assessment_changed: 'Your assessment changed in another tab. Reload to see the latest result.',
  sign_in_required: 'Sign in again to request an AI evaluation.',
  busy: 'AI evaluation is busy. Try again in a minute.',
  unavailable: 'AI evaluation could not finish. Try again in a moment.',
};

export function CareerEvaluation({ assessment, user }: { assessment: Assessment; user: User }) {
  const [report, setReport] = useState<CareerEvaluationReport>();
  const [status, setStatus] = useState('idle');
  const activeRequest = useRef<AbortController>(null);
  const fingerprint = assessmentFingerprint(assessment);
  const storageKey = `lifenavigator:career-evaluation-v${careerMapVersion}:${user.uid}:${fingerprint}`;
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
      if (isCareerEvaluationReport(saved, assessment)) setReport(saved);
    } catch { /* The evaluation can still render without browser storage. */ }
  }, [assessment, storageKey]);

  useEffect(() => () => activeRequest.current?.abort(), []);

  async function generate() {
    if (activeRequest.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setStatus('loading');
    try {
      const token = await user.getIdToken();
      const response = await fetch('/api/assessment/evaluation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ uid: user.uid, fingerprint }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok || !isCareerEvaluationReport(result.report, assessment)) {
        setStatus(typeof result.status === 'string' && Object.hasOwn(messages, result.status) ? result.status : 'unavailable');
        return;
      }
      setReport(result.report);
      setStatus('idle');
      try { sessionStorage.setItem(storageKey, JSON.stringify(result.report)); } catch { /* Keep the report on screen. */ }
      requestAnimationFrame(() => heading.current?.focus());
    } catch {
      if (!controller.signal.aborted) setStatus('unavailable');
    } finally {
      activeRequest.current = null;
    }
  }

  const evaluation = report?.evaluation;
  const area = assessmentArea(assessment.answers);
  const { counts } = summarizeInterests(assessment.answers);
  return <section className="panel career-evaluation" aria-labelledby="career-evaluation-heading">
    <h2 id="career-evaluation-heading" ref={heading} tabIndex={-1}>AI career map</h2>
    {!evaluation ? <>
      <p>Compare possible paths, see which one to explore first, and find an activity to try. This shares your selected activities and study pace with OpenAI.</p>
      <button className="button button-outline" type="button" disabled={status === 'loading'} onClick={generate}>
        <Sparkles size={17} aria-hidden /> {status === 'loading' ? 'Comparing your choices…' : status === 'idle' ? 'Generate career map' : 'Try again'}
      </button>
      {status !== 'idle' && <p className="muted" role="status">{status === 'loading' ? 'Preparing your career map.' : messages[status]}</p>}
    </> : <>
      <div className="career-map-root">
        <h3>{evaluation.recommendations.length} paths to explore</h3>
        <p>{evaluation.summary}</p>
      </div>
      <ol className="career-map-branches" aria-label="Career paths in suggested order">
        {evaluation.recommendations.map(({ path, rationale, evidence, branches, activity }, index) => (
          <li key={path}>
            <article className={index === 0 ? 'career-map-card career-map-first' : 'career-map-card'} aria-labelledby={`career-map-${path}`}>
              <header>
                <h3 id={`career-map-${path}`}>{tracks[path].title}</h3>
                {index === 0 && <span className="career-map-start">Start here</span>}
              </header>
              <p>{rationale}</p>
              <ul className="career-map-areas" aria-label={`Work areas in ${tracks[path].title}`}>
                {branches.map((branch) => <li key={branch}>{branch}</li>)}
              </ul>
              <details className="career-map-details" open={index === 0}>
                <summary>Answer evidence and next step <span>{counts[path]}/{assessment.answers.length} picks</span></summary>
                {evidence.length > 0 ? <ul>
                  {evidence.map((question) => <li key={question}>
                    {assessmentQuestion(area, question - 1).choices.find((choice) => choice.value === path)?.label}
                  </li>)}
                </ul> : <p>You can try this as a comparison path.</p>}
                <p><strong>First activity to try:</strong> {activity}</p>
                <Link className="text-action" href={`/roadmap?track=${path}`} aria-label={`Open ${tracks[path].title} roadmap`}>
                  Open roadmap <ArrowRight size={15} aria-hidden />
                </Link>
              </details>
            </article>
          </li>
        ))}
      </ol>
      <h3>Reflect on what you tried</h3>
      <p>Think about what you noticed while trying the activity above. You don’t need prior work experience.</p>
      <p>{evaluation.reflectionQuestion}</p>
      <p className="muted">Generated by {report.model} for career exploration.</p>
    </>}
  </section>;
}
