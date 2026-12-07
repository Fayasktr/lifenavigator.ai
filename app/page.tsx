import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Check, Compass, Map, ScanSearch } from 'lucide-react';
import compass from '@/public/compass-daylight.webp';

const steps = [
  { icon: Compass, title: 'Explore your interests', text: 'Find out which tech tasks you’d enjoy trying.', href: '/assessment', color: 'violet' },
  { icon: ScanSearch, title: 'Practice your reasoning', text: 'Try nine questions and see how to solve each one.', href: '/aptitude', color: 'blue' },
  { icon: Map, title: 'Build your roadmap', text: 'Work toward a portfolio project, one step at a time.', href: '/roadmap', color: 'peach' },
];

export default function Home() {
  return <>
    <section className="shell hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <p className="hero-label">For students and career switchers</p>
        <h1 id="hero-heading">Find a tech career <span>to try.</span></h1>
        <p className="hero-lead">Explore four tech careers, try a short aptitude practice test, and get a project-by-project roadmap.</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/assessment">Start with your interests <ArrowRight size={18} aria-hidden /></Link>
          <a className="text-action" href="#example-roadmap">See an example <ArrowDown size={15} aria-hidden /></a>
        </div>
      </div>
      <div className="hero-art">
        <div className="hero-image">
          <Image src={compass} alt="" fill sizes="(max-width: 680px) 92vw, (max-width: 1260px) 45vw, 540px" placeholder="blur" preload />
        </div>
        <aside className="hero-caption" id="example-roadmap" aria-label="Example roadmap" tabIndex={-1}>
          <p className="caption-label">Example roadmap</p>
          <h2>Data analytics</h2>
          <p><Check size={15} aria-hidden /> Clean a public dataset</p>
          <p><Check size={15} aria-hidden /> Build an analysis dashboard</p>
        </aside>
      </div>
    </section>
    <section className="steps" id="how-it-works" aria-labelledby="steps-title">
      <div className="shell">
        <h2 id="steps-title">Choose a next step</h2>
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
