import Link from 'next/link';
import { ArrowDown, ArrowRight, Check, Compass, Map, Navigation, ScanSearch } from 'lucide-react';

const steps = [
  { icon: Compass, title: 'Explore your interests', text: 'Find out which tech tasks you’d enjoy trying.', href: '/assessment', color: 'violet' },
  { icon: ScanSearch, title: 'Take an aptitude test', text: 'Try nine questions and review your results for free.', href: '/aptitude', color: 'blue' },
  { icon: Map, title: 'Build your roadmap', text: 'Work toward a portfolio project, one step at a time.', href: '/roadmap', color: 'peach' },
];

export default function Home() {
  return <>
    <section className="shell hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <p className="hero-label">For students and career switchers</p>
        <h1 id="hero-heading">Find a tech career <span>to try.</span></h1>
        <p className="hero-lead">Try a free aptitude test, explore four tech careers, and plan your first portfolio project.</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/aptitude">Explore aptitude tests <ArrowRight size={18} aria-hidden /></Link>
          <a className="text-action" href="#example-roadmap">See an example <ArrowDown size={15} aria-hidden /></a>
        </div>
      </div>
      <div className="hero-art">
        <div className="route-art" aria-hidden="true">
          <span className="route-orbit route-orbit-outer" />
          <span className="route-orbit route-orbit-inner" />
          <span className="route-marker route-marker-start" />
          <span className="route-marker route-marker-middle" />
          <span className="route-dial"><Navigation size={38} strokeWidth={1.6} /></span>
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
