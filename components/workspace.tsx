'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { isAssessment, type Assessment } from '@/lib/career';
import { firebaseConfigured, getFirebase } from '@/lib/firebase';

type Workspace = { assessment?: Assessment; progress?: Record<string, boolean>; mentorNotes?: string };
type Sync = 'loading' | 'synced' | 'pending' | 'offline' | 'error';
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
      /^(engineering|design|data|product|medicine|law|ips)-[0-3]-[01]$/.test(key) && typeof checked === 'boolean',
    ));
  }
  return safe;
}

const WorkspaceContext = createContext<{
  data: Workspace;
  user: User | null;
  configured: boolean;
  ready: boolean;
  sync: Sync;
  message: string;
  canSave: boolean;
  save: (change: Workspace) => Promise<boolean>;
  login: () => Promise<void>;
  logout: () => Promise<void>;
} | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<{ user: User | null; ready: boolean }>({ user: null, ready: !firebaseConfigured });
  const [cloud, setCloud] = useState<{ uid: string; data: Workspace; sync: Sync } | null>(null);
  const [message, setMessage] = useState('');
  const user = auth.user;

  useEffect(() => {
    const firebase = getFirebase();
    const unsubscribe = firebase && onAuthStateChanged(firebase.auth,
      (user) => {
        setCloud((current) => current?.uid === user?.uid ? current : null);
        setAuth({ user, ready: true });
      },
      () => { setAuth({ user: null, ready: true }); setMessage('Sign-in is temporarily unavailable.'); },
    );
    return () => { unsubscribe?.(); };
  }, []);

  useEffect(() => {
    const firebase = getFirebase();
    if (!firebase || !user) return;
    return onSnapshot(doc(firebase.db, collection, user.uid), { includeMetadataChanges: true }, (snapshot) => {
      const sync = snapshot.metadata.hasPendingWrites ? 'pending' : snapshot.metadata.fromCache ? 'offline' : 'synced';
      setCloud({ uid: user.uid, data: readWorkspace(snapshot.data()), sync });
    }, () => {
      setCloud({ uid: user.uid, data: empty, sync: 'error' });
      setMessage('LifeNavigator could not load your Firebase workspace. Try reloading.');
    });
  }, [user]);

  const activeCloud = cloud && cloud.uid === user?.uid ? cloud : null;
  const sync = activeCloud?.sync ?? 'loading';
  const canSave = sync === 'synced' || sync === 'pending';

  async function save(change: Workspace): Promise<boolean> {
    setMessage('');
    const firebase = getFirebase();
    if (!user || !firebase || firebase.auth.currentUser?.uid !== user.uid || !canSave) return false;
    try {
      await setDoc(doc(firebase.db, collection, user.uid), change, { merge: true });
      return firebase.auth.currentUser?.uid === user.uid;
    } catch {
      if (firebase.auth.currentUser?.uid === user.uid) {
        setMessage('Firebase could not save this change. Check your connection and try again.');
      }
      return false;
    }
  }

  async function login() {
    const firebase = getFirebase();
    if (!firebase) return;
    setMessage('');
    try { await signInWithPopup(firebase.auth, new GoogleAuthProvider()); }
    catch (error) {
      const code = (error as { code?: string }).code;
      if (code === 'auth/unauthorized-domain') setMessage('Google sign-in is unavailable on this address. Open the production site to sign in.');
      else if (code === 'auth/popup-blocked') setMessage('Allow pop-ups for this site and try Google sign-in again.');
      else setMessage('Google sign-in did not complete. Please try again.');
    }
  }

  async function logout() {
    const firebase = getFirebase();
    if (!firebase) return;
    try { await signOut(firebase.auth); setMessage(''); }
    catch { setMessage('Sign-out did not complete. Please try again.'); }
  }

  return <WorkspaceContext.Provider value={{
    data: activeCloud?.data ?? empty, user, configured: firebaseConfigured, ready: auth.ready,
    sync, message, canSave, save, login, logout,
  }}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error('WorkspaceProvider is required');
  return value;
}
