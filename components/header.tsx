'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Compass, Menu, X } from 'lucide-react';
import { useState } from 'react';

const items = [{ name: 'Explore', href: '/' }, { name: 'Roadmap', href: '/roadmap' }, { name: 'Mentorship', href: '/mentorship' }];

export function Brand() {
  return <Link className="brand" href="/" aria-label="LifeNavigator home">
    <span className="brand-mark"><Compass size={21} aria-hidden /></span>
    <span>Life<span className="brand-accent">Navigator</span></span>
  </Link>;
}

export function Header() {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  return <header className="header">
    <div className="shell header-inner">
      <Brand />
      <nav className={open ? 'nav nav-open' : 'nav'} aria-label="Main" id="main-nav">
        {items.map(({ name, href }) => <Link key={href} href={href} onClick={() => setOpenOn(null)} aria-current={pathname === href ? 'page' : undefined}>{name}</Link>)}
        <Link className="mobile-account" href="/account" onClick={() => setOpenOn(null)}>Account <ArrowUpRight size={15} aria-hidden /></Link>
      </nav>
      <Link className="button button-small header-account" href="/account">Account <ArrowUpRight size={15} aria-hidden /></Link>
      <button className="menu-toggle" type="button" aria-controls="main-nav" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpenOn(open ? null : pathname)}>{open ? <X /> : <Menu />}</button>
    </div>
  </header>;
}
