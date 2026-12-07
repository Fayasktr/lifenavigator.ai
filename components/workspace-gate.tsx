'use client';

import { Cloud, LogIn } from 'lucide-react';
import { Fragment, useState, type ReactNode } from 'react';
import { useWorkspace } from '@/components/workspace';

export function GoogleSignIn() {
  const { configured, login } = useWorkspace();
  const [busy, setBusy] = useState(false);

  if (!configured) return <p className="muted">Google sign-in is available on the <a href="https://lifenavigator-next.vercel.app/">production site</a>.</p>;

  return <div className="row-actions">
    <button type="button" className="button button-primary" disabled={busy} onClick={async () => {
      setBusy(true);
      try { await login(); } finally { setBusy(false); }
    }}><LogIn size={17} aria-hidden /> {busy ? 'Opening Google…' : 'Continue with Google'}</button>
  </div>;
}

export function WorkspaceGate({ children, title = 'Sign in to continue', description = 'Use Google to save your assessment, roadmap, and mentor notes to your account.' }: {
  children: ReactNode;
  title?: string;
  description?: string;
}) {
  const { ready, user, sync, message } = useWorkspace();
  if (ready && user && sync !== 'loading' && sync !== 'error') {
    return <Fragment key={user.uid}>{children}</Fragment>;
  }

  return <section className="shell narrow page-space">
    <div className="panel result-panel">
      <div className="step-icon violet"><Cloud size={24} aria-hidden /></div>
      {!ready || (user && sync === 'loading') ? <p role="status">Connecting to your workspace…</p> : user ? <>
        <h1 className="spaced-heading">Workspace unavailable</h1>
        <button type="button" className="button button-outline" onClick={() => window.location.reload()}>Reload workspace</button>
      </> : <>
        <h1 className="spaced-heading">{title}</h1>
        <p className="page-lead">{description}</p>
        <GoogleSignIn />
      </>}
      {message && <p className="muted" role="status">{message}</p>}
    </div>
  </section>;
}
