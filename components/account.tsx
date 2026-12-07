'use client';

import { Cloud, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useWorkspace } from '@/components/workspace';
import { GoogleSignIn } from '@/components/workspace-gate';

export function Account() {
  const { ready, user, logout, message, sync } = useWorkspace();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    try { await logout(); } finally { setBusy(false); }
  }

  return <section className="shell narrow page-space"><div className="panel result-panel">
    <div className="step-icon violet"><Cloud size={24} aria-hidden /></div>
    <h1 className="spaced-heading">Your account</h1>
    {!ready ? <p role="status">Checking your sign-in…</p> : user ? <>
      <p className="page-lead">{user.displayName || user.email}</p>
      <p className="muted" role="status">{sync === 'synced' ? 'Your progress is synced.' : sync === 'error' ? 'Cloud sync is unavailable.' : sync === 'offline' ? 'You’re working offline.' : sync === 'pending' ? 'Saving your changes…' : 'Connecting to cloud sync…'}</p>
      <div className="row-actions"><button type="button" className="button button-outline" onClick={signOut} disabled={busy || sync === 'pending'}><LogOut size={17} aria-hidden /> Sign out</button></div>
    </> : <>
      <p className="page-lead">Use Google to access your assessment, roadmap, and mentor notes across devices.</p>
      <GoogleSignIn />
    </>}
    {message && <p className="muted" role="status">{message}</p>}
  </div></section>;
}
