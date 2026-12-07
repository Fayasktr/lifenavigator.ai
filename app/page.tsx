import Link from 'next/link';
import { ArrowDown, ArrowRight, Compass, Map } from 'lucide-react';
import { AptitudePractice } from '@/components/aptitude-practice';
import { publicAptitudeQuestions } from '@/lib/aptitude';
import { quickAptitudeTest } from '@/lib/aptitude-report';

const steps = [
  { icon: Compass, title: 'Explore your interests', text: 'Compare work in tech, medicine, law, or the Indian Police Service.', href: '/assessment', color: 'violet' },
  { icon: Map, title: 'Build your roadmap', text: 'Turn a career interest into a plan you can try.', href: '/roadmap', color: 'peach' },
];

export default function Home() {
  const quickQuestions = publicAptitudeQuestions(quickAptitudeTest.id);
  return <>
    <section className="shell hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <p className="hero-label">For students and career switchers</p>
        <h1 id="hero-heading">Find a career <span>to explore.</span></h1>
        <p className="hero-lead">Try {quickQuestions.length} quick reasoning questions, or compare career paths based on the work you enjoy.</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#quick-test">Try the free test <ArrowDown size={16} aria-hidden /></a>
        </div>
      </div>
      <AptitudePractice testId={quickAptitudeTest.id} questions={quickQuestions} embedded />
    </section>
    <section className="steps" id="how-it-works" aria-labelledby="steps-title">
      <div className="shell">
        <h2 id="steps-title">Explore a career path</h2>
        <div className="steps-grid">
          {steps.map(({ icon: Icon, title, text, href, color }) => <Link href={href} className="step-card" key={href}>
            <div className={`step-icon ${color}`}><Icon size={22} aria-hidden /></div>
            <ArrowRight className="step-arrow" size={19} aria-hidden />
            <h3>{title}</h3><p>{text}</p>
          </Link>)}
        </div>
      </div>
    </section>
  </>;
}
