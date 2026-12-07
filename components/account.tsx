'use client';

import Link from 'next/link';
import { ArrowRight, Cloud, LogIn, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace';

export function Account() {
  const { configured, ready, user, login, logout, importGuest, hasGuestWork, message, sync } = useWorkspace();
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); } finally { setBusy(false); }
  }

  return <section className="shell narrow page-space"><div className="panel result-panel">
    <div className="step-icon violet"><Cloud size={24} aria-hidden /></div>
    <h1 className="spaced-heading">Your account</h1>
    {!ready ? <p role="status">Checking your sign-in…</p> : user ? <>
      <p className="page-lead">{user.displayName || user.email}</p>
      <p className="muted" role="status">{sync === 'synced' ? 'Your progress is synced.' : sync === 'error' ? 'Cloud sync is unavailable.' : sync === 'offline' ? 'You’re working offline.' : 'Connecting to cloud sync…'}</p>
      <div className="row-actions">{hasGuestWork && <button className="button button-primary" onClick={() => run(importGuest)} disabled={busy || sync !== 'synced'}>Copy guest progress</button>}
        <button className="button button-outline" onClick={() => run(logout)} disabled={busy}><LogOut size={17} aria-hidden /> Sign out</button></div>
    </> : <>
      <p className="page-lead">{configured ? 'Sign in to sync your roadmap and mentor notes across devices.' : 'This preview saves your roadmap and mentor notes in this browser.'}</p>
      <div className="row-actions">{configured && <button className="button button-primary" onClick={() => run(login)} disabled={busy}><LogIn size={17} aria-hidden /> Continue with Google</button>}
        <Link className={configured ? 'text-action' : 'button button-primary'} href="/roadmap">Continue as guest <ArrowRight size={17} aria-hidden /></Link></div>
    </>}
    {message && <p className="muted" role="status">{message}</p>}
  </div></section>;
}
