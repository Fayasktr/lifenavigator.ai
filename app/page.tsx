import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Compass, Map, MessagesSquare, MoveUpRight, Sparkles } from 'lucide-react';
import compass from '@/public/compass.png';

const steps = [
  { icon: Compass, title: 'Discover what fits', text: 'Match your interests to four practical career paths.', href: '/assessment', color: 'violet' },
  { icon: Map, title: 'Make a plan', text: 'Follow a year of milestones with real projects to show.', href: '/roadmap', color: 'blue' },
  { icon: MessagesSquare, title: 'Get another perspective', text: 'Prepare better questions for a conversation with a mentor.', href: '/mentorship', color: 'peach' },
];

export default function Home() {
  return <>
    <section className="shell hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <div className="hero-label"><Sparkles size={15} aria-hidden /> Career planning</div>
        <h1 id="hero-heading">Find your next <span>direction.</span></h1>
        <p>Explore careers that fit the way you think. Turn what you learn into a roadmap you can actually follow.</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/assessment">Take the assessment <ArrowRight size={19} aria-hidden /></Link>
          <a className="text-action" href="#how-it-works">How it works <ArrowDown size={16} aria-hidden /></a>
        </div>
        <div className="hero-meta">3 minutes <span /> Free to start <span /> No sign-in needed</div>
      </div>
      <div className="hero-art">
        <Image src={compass} alt="A floating violet compass" fill sizes="(max-width: 800px) 100vw, 48vw" placeholder="blur" preload />
        <div className="hero-caption"><span className="caption-icon"><MoveUpRight size={19} aria-hidden /></span><div><strong>4 career paths</strong><small>A 12-month plan for each</small></div></div>
      </div>
    </section>
    <section className="steps" id="how-it-works" aria-labelledby="steps-title">
      <div className="shell">
        <h2 id="steps-title">From curious to clear.</h2>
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
