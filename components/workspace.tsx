'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, onSnapshot, runTransaction, setDoc } from 'firebase/firestore';
import { isAssessment, type Assessment } from '@/lib/career';
import { firebaseConfigured, getFirebase } from '@/lib/firebase';

type Workspace = { assessment?: Assessment; progress?: Record<string, boolean>; mentorNotes?: string };
type Sync = 'local' | 'loading' | 'synced' | 'pending' | 'offline' | 'error';
const guestKey = 'lifenavigator-v2:guest';
const collection = 'lifenavigatorV2Users';
const empty: Workspace = {};

function readWorkspace(value: unknown): Workspace {
  if (!value || typeof value !== 'object') return {};
  const record = value as Workspace;
  const safe: Workspace = {};
  if (isAssessment(record.assessment)) safe.assessment = record.assessment;
  if (typeof record.mentorNotes === 'string') safe.mentorNotes = record.mentorNotes.slice(0, 1500);
  if (record.progress && typeof record.progress === 'object') {
    safe.progress = Object.fromEntries(Object.entries(record.progress).filter(([key, checked]) =>
      /^(engineering|design|data|product)-[0-3]-[01]$/.test(key) && typeof checked === 'boolean',
    ));
  }
  return safe;
}

function readGuest(): Workspace {
  try { return readWorkspace(JSON.parse(localStorage.getItem(guestKey) ?? 'null')); }
  catch { return {}; }
}

const WorkspaceContext = createContext<{
  data: Workspace;
  user: User | null;
  configured: boolean;
  ready: boolean;
  sync: Sync;
  message: string;
  hasGuestWork: boolean;
  save: (change: Workspace) => void;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  importGuest: () => Promise<void>;
} | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [guest, setGuest] = useState<Workspace>(empty);
  const [guestReady, setGuestReady] = useState(false);
  const [auth, setAuth] = useState<{ user: User | null; ready: boolean }>({ user: null, ready: !firebaseConfigured });
  const [cloud, setCloud] = useState<{ uid: string; data: Workspace; sync: Sync } | null>(null);
  const [message, setMessage] = useState('');
  const user = auth.user;

  useEffect(() => {
    function loadGuest() { setGuest(readGuest()); }
    loadGuest();
    setGuestReady(true);
    window.addEventListener('storage', loadGuest);
    const firebase = getFirebase();
    const unsubscribe = firebase && onAuthStateChanged(firebase.auth,
      (user) => { setCloud(null); setAuth({ user, ready: true }); },
      () => { setAuth({ user: null, ready: true }); setMessage('Sign-in is temporarily unavailable.'); },
    );
    return () => { window.removeEventListener('storage', loadGuest); unsubscribe?.(); };
  }, []);

  useEffect(() => {
    const firebase = getFirebase();
    if (!firebase || !user) return;
    return onSnapshot(doc(firebase.db, collection, user.uid), { includeMetadataChanges: true }, (snapshot) => {
      const sync = snapshot.metadata.hasPendingWrites ? 'pending' : snapshot.metadata.fromCache ? 'offline' : 'synced';
      setCloud({ uid: user.uid, data: readWorkspace(snapshot.data()), sync });
    }, () => {
      setCloud({ uid: user.uid, data: empty, sync: 'error' });
      setMessage('Cloud sync is unavailable. Guest work in this browser is still saved.');
    });
  }, [user]);

  function save(change: Workspace) {
    setMessage('');
    if (!user) {
      const last = readGuest();
      const next = { ...last, ...change, ...(change.progress && { progress: { ...last.progress, ...change.progress } }) };
      setGuest(next);
      try { localStorage.setItem(guestKey, JSON.stringify(next)); }
      catch { setMessage('Browser storage is unavailable. Your changes only last until you leave this page.'); }
      return;
    }
    const firebase = getFirebase();
    if (!firebase) return;
    void setDoc(doc(firebase.db, collection, user.uid), change, { merge: true }).catch(() => {
      setMessage('This change could not be synced. Check your connection and try again.');
    });
  }

  async function login() {
    const firebase = getFirebase();
    if (!firebase) return;
    setMessage('');
    try { await signInWithPopup(firebase.auth, new GoogleAuthProvider()); }
    catch (error) {
      const code = (error as { code?: string }).code;
      setMessage(code === 'auth/unauthorized-domain' ? 'Sign-in needs this site address added in Firebase.' : 'Google sign-in did not complete. Please try again.');
    }
  }

  async function logout() {
    const firebase = getFirebase();
    if (!firebase) return;
    try { await signOut(firebase.auth); setMessage(''); }
    catch { setMessage('Sign-out did not complete. Please try again.'); }
  }

  async function importGuest() {
    const firebase = getFirebase();
    if (!firebase || !user) return;
    setMessage('');
    try {
      const ref = doc(firebase.db, collection, user.uid);
      await runTransaction(firebase.db, async (transaction) => {
        const current = readWorkspace((await transaction.get(ref)).data());
        const changes: Workspace = {};
        if (!current.assessment && guest.assessment) changes.assessment = guest.assessment;
        if (current.mentorNotes === undefined && guest.mentorNotes !== undefined) changes.mentorNotes = guest.mentorNotes;
        if (guest.progress) changes.progress = { ...guest.progress, ...current.progress };
        if (Object.keys(changes).length) transaction.set(ref, changes, { merge: true });
      });
      setMessage('Guest work copied. Existing account progress takes priority.');
    } catch { setMessage('Guest work could not be copied. Please try again.'); }
  }

  const activeCloud = cloud?.uid === user?.uid ? cloud : null;
  return <WorkspaceContext.Provider value={{
    data: user ? activeCloud?.data ?? empty : guest,
    user, configured: firebaseConfigured, ready: auth.ready && guestReady,
    sync: user ? activeCloud?.sync ?? 'loading' : 'local', message,
    hasGuestWork: Object.keys(guest).length > 0, save, login, logout, importGuest,
  }}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error('WorkspaceProvider is required');
  return value;
}
