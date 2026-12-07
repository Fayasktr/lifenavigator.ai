import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ScanSearch } from 'lucide-react';
import { LatestAptitudeLink } from '@/components/aptitude-results';
import { aptitudeQuestions } from '@/lib/aptitude';
import { aptitudeDomains, coreAptitudeTest } from '@/lib/aptitude-report';

export const metadata: Metadata = {
  title: 'Aptitude tests',
  description: 'Take a free reasoning test and see how you did across numbers, logic, and evidence.',
};

export default function AptitudePage() {
  return <section className="shell narrow page-space aptitude-hub">
    <h1>Aptitude tests</h1>
    <p className="page-lead">Try realistic problems and see how you worked through them.</p>
    <article className="panel test-card" aria-labelledby="core-reasoning-title">
      <div className="test-card-top"><span className="step-icon blue"><ScanSearch size={23} aria-hidden /></span><span className="free-tag">{coreAptitudeTest.access}</span></div>
      <h2 id="core-reasoning-title">{coreAptitudeTest.title}</h2>
      <p className="muted">{aptitudeQuestions.length} questions · Untimed · No account needed</p>
      <ul className="test-topics" aria-label="Skills covered">{Object.values(aptitudeDomains).map((label) => <li key={label}>{label}</li>)}</ul>
      <div className="row-actions"><Link href="/aptitude/take" className="button button-primary">Start free test <ArrowRight size={18} aria-hidden /></Link><LatestAptitudeLink /></div>
    </article>
  </section>;
}
