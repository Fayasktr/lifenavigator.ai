import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ScanSearch } from 'lucide-react';
import { LatestAptitudeLink } from '@/components/aptitude-results';
import { aptitudeQuestionCount } from '@/lib/aptitude';
import { aptitudeTests, quickAptitudeTest } from '@/lib/aptitude-report';

export const metadata: Metadata = {
  title: 'Aptitude tests',
  description: 'Take a free reasoning test and see how you did across numbers, logic, and evidence.',
};

export default function AptitudePage() {
  return <section className="shell narrow page-space aptitude-hub">
    <h1>Aptitude tests</h1>
    <p className="page-lead">Practice numbers, logic, and evidence at your own pace.</p>
    <div className="test-catalog">{aptitudeTests.map((test) => <article className="panel test-card" key={test.id} aria-labelledby={test.id}>
      <div className="test-card-top"><span className="step-icon blue"><ScanSearch size={22} aria-hidden /></span><span className="free-tag">{test.access}</span></div>
      <h2 id={test.id}>{test.title}</h2>
      <p className="muted">{aptitudeQuestionCount(test.id)} questions · Untimed</p>
      <div className="row-actions"><Link href={test.href} className={test.id === quickAptitudeTest.id ? 'button button-primary' : 'button button-outline'}>
        {test.id === quickAptitudeTest.id ? 'Start quick test' : 'Start full test'} <ArrowRight size={17} aria-hidden />
      </Link></div>
    </article>)}</div>
    <div className="row-actions"><LatestAptitudeLink /></div>
  </section>;
}
