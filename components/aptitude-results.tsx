'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleDot } from 'lucide-react';
import { useEffect, useState } from 'react';
import { aptitudeDomains, coreAptitudeTest, findAptitudeTest, quickAptitudeTest, type AptitudeReport } from '@/lib/aptitude-report';
import { readAptitudeReport } from '@/lib/aptitude-storage';

export function LatestAptitudeLink() {
  const [hasReport, setHasReport] = useState(false);
  useEffect(() => { setHasReport(Boolean(readAptitudeReport())); }, []);
  return hasReport ? <Link href="/aptitude/results" className="text-action">View latest results</Link> : null;
}

export function AptitudeResults() {
  const [report, setReport] = useState<AptitudeReport | null>();
  useEffect(() => { setReport(readAptitudeReport()); }, []);

  if (!report) return <section className="shell narrow page-space">
    <h1>Aptitude results</h1>
    {report === undefined ? <p className="page-lead" role="status">Loading your results…</p> : <>
      <p className="page-lead">Complete the free test to see your score and answer review.</p>
      <div className="row-actions"><Link href={quickAptitudeTest.href} className="button button-primary">Start quick test <ArrowRight size={18} aria-hidden /></Link></div>
    </>}
  </section>;

  const test = findAptitudeTest(report.testId) ?? quickAptitudeTest;
  const coaching = report.coaching.status === 'ready' ? report.coaching : null;
  return <section className="shell narrow page-space">
    <Link href="/aptitude" className="text-action test-back"><ArrowLeft size={15} aria-hidden /> Aptitude tests</Link>
    <p className="eyebrow">{test.title}</p>
    <h1>Aptitude results</h1>
    <div className="result-overview panel">
      <p className="result-score"><strong>{report.correct}</strong><span> / {report.total} correct</span></p>
      <p className="muted">Your score reflects the questions in this attempt.</p>
      {coaching && <><p className="result-summary">{coaching.content.summary}</p>{coaching.model && <p className="muted">AI coaching by {coaching.model}</p>}</>}
    </div>
    <h2 className="result-subheading">Answers by topic</h2>
    <div className="skill-results">
      {report.skills.map((skill) => <section className="skill-result" key={skill.id}>
        <div><h3>{aptitudeDomains[skill.id]}</h3><strong>{skill.correct}/{skill.total}</strong></div>
        <progress className="progress" aria-label={`${aptitudeDomains[skill.id]} score`} value={skill.correct} max={skill.total} />
        {coaching && <p>{coaching.content.nextSteps[skill.id]}</p>}
      </section>)}
    </div>
    {report.coaching.status === 'unavailable' && <p className="muted">Personalized coaching is temporarily unavailable.</p>}
    <h2 className="result-subheading">Answer review</h2>
    <div className="answer-review">
      {report.review.map((item, index) => <details key={index}>
        <summary><span>{item.correct ? <Check size={16} aria-hidden /> : <CircleDot size={16} aria-hidden />}{index + 1}. {item.question}</span><small>{item.correct ? 'Correct' : 'Review'} <ChevronDown className="review-chevron" size={14} aria-hidden /></small></summary>
        <div>
          <p>{item.scenario}</p>
          {!item.correct && <p><strong>Your answer:</strong> {item.selected}</p>}
          <p><strong>Correct answer:</strong> {item.answer}</p>
          <p>{item.explanation}</p>
        </div>
      </details>)}
    </div>
    <div className="row-actions">
      {test.id === quickAptitudeTest.id && <Link href={coreAptitudeTest.href} className="button button-primary">Try the full test <ArrowRight size={18} aria-hidden /></Link>}
      <Link href={test.href} className="button button-outline">Retake this test</Link>
    </div>
  </section>;
}
