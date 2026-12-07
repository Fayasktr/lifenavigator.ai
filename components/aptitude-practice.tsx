'use client';

import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { aptitudeDomains, isAptitudeReport, type AptitudeQuestion, type AptitudeTestId } from '@/lib/aptitude-report';
import { saveAptitudeReport } from '@/lib/aptitude-storage';

export function AptitudePractice({ testId, questions, embedded = false }: {
  testId: AptitudeTestId;
  questions: AptitudeQuestion[];
  embedded?: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const QuestionHeading = embedded ? 'h3' : 'h1';
  const question = questions[step];
  const last = step + 1 === questions.length;

  function showQuestion(index: number) {
    setError('');
    setStep(index);
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function submit() {
    if (!last) return showQuestion(step + 1);
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/aptitude/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testId, answers }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok || !isAptitudeReport(result.report) || result.report.testId !== testId) {
        throw new Error(result.error?.message || 'Your results couldn’t load. Try again.');
      }
      saveAptitudeReport(result.report);
      router.push('/aptitude/results');
    } catch (error) {
      setError(error instanceof Error && error.name === 'Error' ? error.message : 'Your results couldn’t load. Try again.');
      setSubmitting(false);
    }
  }

  return <section className={embedded ? 'panel quick-quiz' : 'shell narrow page-space'} id={embedded ? 'quick-test' : undefined}
    aria-labelledby={embedded ? 'quick-test-heading' : undefined} tabIndex={embedded ? -1 : undefined}>
    {embedded ? <h2 id="quick-test-heading">Quick aptitude test</h2> :
      <Link href="/aptitude" className="text-action test-back"><ArrowLeft size={15} aria-hidden /> Aptitude tests</Link>}
    <div className="progress-label"><span>{aptitudeDomains[question.domain]}</span><span>{step + 1} of {questions.length}</span></div>
    <progress className="progress" aria-label="Test progress" value={step + 1} max={questions.length} />
    <div className={embedded ? 'quick-quiz-body' : 'panel assessment-panel'}>
      <QuestionHeading className="quiz-question" ref={heading} tabIndex={-1}>{question.question}</QuestionHeading>
      <p className="page-lead">{question.scenario}</p>
      <fieldset className="choices" disabled={submitting}>
        <legend className="sr-only">Choose one answer</legend>
        {question.options.map((option, index) => {
          const selected = answers[step] === index;
          return <label className={selected ? 'choice selected' : 'choice'} key={option}>
            <input type="radio" name={`aptitude-${step}`} checked={selected} onChange={() => {
              const next = [...answers];
              next[step] = index;
              setAnswers(next);
            }} />
            <span className="radio-mark">{selected && <Check size={14} aria-hidden />}</span><span>{option}</span>
          </label>;
        })}
      </fieldset>
      <div className="assessment-actions">
        {(!embedded || step > 0) && <button type="button" className="button button-outline" disabled={!step || submitting} onClick={() => showQuestion(step - 1)}><ArrowLeft size={17} aria-hidden /> Back</button>}
        <button type="button" className="button button-primary" disabled={answers[step] === undefined || submitting} onClick={submit}>
          {submitting ? 'Preparing results…' : last ? 'See my results' : 'Continue'} <ArrowRight size={18} aria-hidden />
        </button>
      </div>
      {submitting && <p className="sr-only" role="status">Preparing your results.</p>}
      {error && <p className="muted" role="alert">{error}</p>}
    </div>
  </section>;
}
