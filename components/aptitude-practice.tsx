'use client';

import { ArrowLeft, ArrowRight, Check, ScanSearch } from 'lucide-react';
import { useRef, useState } from 'react';
import { aptitudeDomains, aptitudeQuestions, scoreAptitude } from '@/lib/aptitude';

export function AptitudePractice() {
  const [step, setStep] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [complete, setComplete] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const total = aptitudeQuestions.length;

  function showQuestion(index: number) {
    setStep(index);
    requestAnimationFrame(() => heading.current?.focus());
  }

  const result = complete ? scoreAptitude(answers) : null;
  if (result) return <section className="shell narrow page-space">
    <div className="panel result-panel">
      <p className="eyebrow">Aptitude practice</p>
      <h1 ref={heading} tabIndex={-1}>{result.correct} out of {result.total} correct</h1>
      <p className="page-lead">Here’s how you did on this set, with one way to practice each skill.</p>
      <div className="skill-results">
        {result.skills.map((skill) => <section className="skill-result" key={skill.id}>
          <div><h2>{skill.label}</h2><strong>{skill.correct}/{skill.total}</strong></div>
          <progress className="progress" aria-label={`${skill.label} score`} value={skill.correct} max={skill.total} />
          <p>{skill.practice}</p>
        </section>)}
      </div>
      <details className="answer-review">
        <summary>Review your answers</summary>
        <ol>{aptitudeQuestions.map((question, index) => <li key={question.question}>
          <p><strong>{question.question}</strong></p>
          <p>{question.scenario}</p>
          <p>{answers[index] === question.answer ? 'Correct' : `You chose: ${question.options[answers[index]]}`}</p>
          <p><strong>Answer:</strong> {question.options[question.answer]} {question.explanation}</p>
        </li>)}</ol>
      </details>
      <div className="row-actions"><button type="button" className="button button-outline" onClick={() => {
        setAnswers([]);
        setComplete(false);
        showQuestion(0);
      }}>Practice again</button></div>
    </div>
  </section>;

  if (step === null) return <section className="shell narrow page-space">
    <div className="panel result-panel">
      <div className="step-icon blue"><ScanSearch size={23} aria-hidden /></div>
      <h1>Aptitude practice</h1>
      <p className="page-lead">Try nine short scenarios on numbers, logic, and evidence. Take your time, then see how to work through each answer.</p>
      <p className="muted">This practice score reflects this set of questions. You can review your results until you leave the page.</p>
      <div className="row-actions"><button type="button" className="button button-primary" onClick={() => showQuestion(0)}>Start practice <ArrowRight size={18} aria-hidden /></button></div>
    </div>
  </section>;

  const question = aptitudeQuestions[step];
  return <section className="shell narrow page-space">
    <div className="progress-label"><span>{aptitudeDomains[question.domain]}</span><span>{step + 1} of {total}</span></div>
    <progress className="progress" aria-label="Practice progress" value={step + 1} max={total} />
    <div className="panel assessment-panel">
      <h1 ref={heading} tabIndex={-1}>{question.question}</h1>
      <p className="page-lead">{question.scenario}</p>
      <fieldset className="choices">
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
        <button type="button" className="button button-outline" disabled={step === 0} onClick={() => showQuestion(step - 1)}><ArrowLeft size={17} aria-hidden /> Back</button>
        <button type="button" className="button button-primary" disabled={answers[step] === undefined} onClick={() => {
          if (step + 1 < total) showQuestion(step + 1);
          else {
            setComplete(true);
            requestAnimationFrame(() => heading.current?.focus());
          }
        }}>{step + 1 === total ? 'See my results' : 'Continue'} <ArrowRight size={18} aria-hidden /></button>
      </div>
    </div>
  </section>;
}
