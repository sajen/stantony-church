// Family / admin sign-in state.
// - Admin: has a document at admins/{uid}.
// - Family: any member signs in with the family code, their own mobile and the family password.
//   The family record and the member's session document are both watched live. The phone signs
//   out by itself when the member logs in elsewhere, an admin resets the password (session
//   deleted), or the mobile is removed from the record.
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut as fbSignOut
} from '@react-native-firebase/auth';
import {
  getFirestore, doc, getDoc, setDoc, deleteDoc, onSnapshot, serverTimestamp
} from '@react-native-firebase/firestore';
import { codeToEmail, emailToCode, normalizeCode, sameMobile } from './authHelpers';
import { familyFromDoc, snapExists } from './fs';
import { clearFamilyPhotos } from './photos';
import {
  clearSession, loadSession, memberForMobile, mobileBelongs, mobileKey, newDeviceValue, saveSession, type Session
} from './session';
import { setAnalyticsUser, track } from '../utils/analytics';
import type { Family, Member } from './types';

type Status = 'loading' | 'signedOut' | 'family' | 'admin';
export type LoginError = 'loginErr' | 'tooMany' | 'networkErr' | 'adminOnly';

type AuthState = {
  status: Status;
  uid: string | null;
  code: string | null;
  family: Family | null;          // the signed-in family's own record
  member: Member | null;          // the signed-in member
  adminName: string | null;
  /** adminOnly: the laptop website, where only the parish office signs in. */
  signIn: (code: string, mobile: string, password: string, opts?: { adminOnly?: boolean }) => Promise<{ ok: true; role: 'family' | 'admin' } | { ok: false; error: LoginError }>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState>(null as unknown as AuthState);

const sessionRef = (code: string, mobile: string) =>
  doc(getFirestore(), 'families', code, 'sessions', mobileKey(mobile));

/** Firestore writes wait for a connection; don't let the screen wait with them. */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error('network timeout')), ms))]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [uid, setUid] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [mobile, setMobile] = useState<string | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  const [adminName, setAdminName] = useState<string | null>(null);
  const unsubs = useRef<(() => void)[]>([]);
  const signingIn = useRef(false);        // signIn() is checking: ignore auth events until it decides
  const active = useRef<string | null>(null);

  const stop = () => { unsubs.current.forEach((u) => u()); unsubs.current = []; active.current = null; };

  const showSignedOut = () => {
    stop();
    setUid(null); setCode(null); setMobile(null); setFamily(null); setAdminName(null);
    setStatus('signedOut');
    setAnalyticsUser(null, 'guest');
    clearSession();
    clearFamilyPhotos();
  };

  /** Sign this phone out without touching the session document, which may be another phone's now. */
  const forceSignOut = () => {
    showSignedOut();
    if (getAuth().currentUser) fbSignOut(getAuth()).catch(() => {});
  };

  const enterAdmin = (userId: string, name: string) => {
    stop();
    active.current = userId;
    setUid(userId); setFamily(null); setMobile(null); setAdminName(name);
    setStatus('admin');
    setAnalyticsUser(userId, 'admin');
  };

  const enterFamily = (s: Extract<Session, { role: 'family' }>) => {
    stop();
    active.current = s.uid;
    setUid(s.uid); setCode(s.code); setMobile(s.mobile); setFamily(null); setAdminName(null);
    setStatus('family');
    setAnalyticsUser(s.uid, 'family');

    const onErr = (e: Error) => {
      console.warn('[auth] listener', e?.message);
      const c = (e as { code?: string })?.code || '';
      if (c.includes('permission-denied') || c.includes('unauthenticated')) forceSignOut();
    };
    // Cached data is shown, but only an answer from the server may sign the phone out.
    unsubs.current = [
      onSnapshot(doc(getFirestore(), 'families', s.code), { includeMetadataChanges: true }, (snap) => {
        const fam = snapExists(snap) ? familyFromDoc(s.code, snap.data()) : null;
        if (!snap.metadata.fromCache && (!fam || !mobileBelongs(fam, s.mobile))) { forceSignOut(); return; }
        setFamily(fam);
      }, onErr),
      onSnapshot(sessionRef(s.code, s.mobile), { includeMetadataChanges: true }, (snap) => {
        if (snap.metadata.fromCache) return;
        if (!snapExists(snap) || snap.data()?.device !== s.device) forceSignOut();
      }, onErr)
    ];
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(getAuth(), async (user) => {
      if (signingIn.current) return;
      if (!user) { showSignedOut(); return; }
      if (active.current === user.uid) return;

      setStatus('loading');
      const saved = await loadSession();
      const mine = saved && saved.uid === user.uid ? saved : null;
      const current = () => !signingIn.current && getAuth().currentUser?.uid === user.uid && active.current !== user.uid;

      if (mine?.role === 'family') { if (current()) enterFamily(mine); return; }
      try {
        const adminSnap = await getDoc(doc(getFirestore(), 'admins', user.uid));
        if (!current()) return;
        if (snapExists(adminSnap)) {
          setCode(emailToCode(user.email) || null);
          enterAdmin(user.uid, (adminSnap.data()?.name as string) || 'Admin');
          return;
        }
      } catch (e) {
        // Offline with nothing cached: trust the saved role; the rules still protect admin writes.
        console.warn('[auth] admin check failed', (e as Error)?.message);
        if (!current()) return;
        if (mine?.role === 'admin') { enterAdmin(user.uid, 'Admin'); return; }
      }
      // A login without a saved session (e.g. from an older version of the app): ask again.
      forceSignOut();
    });
    return () => { stop(); unsub(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signIn: AuthState['signIn'] = async (rawCode, rawMobile, password, opts) => {
    const auth = getAuth();
    const db = getFirestore();
    const c = normalizeCode(rawCode);
    if (!c || !password || mobileKey(rawMobile).length !== 10) return { ok: false, error: 'loginErr' };

    const reject = async (error: LoginError): Promise<{ ok: false; error: LoginError }> => {
      try { if (auth.currentUser) await fbSignOut(auth); } catch {}
      showSignedOut();
      return { ok: false, error };
    };

    signingIn.current = true;
    try {
      const { user } = await signInWithEmailAndPassword(auth, codeToEmail(c), password);
      const adminSnap = await withTimeout(getDoc(doc(db, 'admins', user.uid)), 15000);
      if (snapExists(adminSnap)) {
        if (!sameMobile(adminSnap.data()?.mobile || '', rawMobile)) return await reject('loginErr');
        await saveSession({ role: 'admin', uid: user.uid });
        setCode(c);
        enterAdmin(user.uid, (adminSnap.data()?.name as string) || 'Admin');
        track('login', { method: 'admin' });
        return { ok: true, role: 'admin' };
      }

      // Checked before claiming a session, so a family member's phone is never signed out by this.
      if (opts?.adminOnly) return await reject('adminOnly');

      const famSnap = await withTimeout(getDoc(doc(db, 'families', c)), 15000);
      const fam = snapExists(famSnap) ? familyFromDoc(c, famSnap.data()) : null;
      if (!fam || !mobileBelongs(fam, rawMobile)) return await reject('loginErr');

      // Claim this member's session; any other phone using this mobile signs out.
      const session = { role: 'family' as const, uid: user.uid, code: c, mobile: mobileKey(rawMobile), device: newDeviceValue() };
      await withTimeout(setDoc(sessionRef(c, session.mobile), { device: session.device, at: serverTimestamp() }), 15000);
      await saveSession(session);
      enterFamily(session);
      track('login', { method: 'family' });
      return { ok: true, role: 'family' };
    } catch (e) {
      const info = `${(e as { code?: string })?.code || ''} ${(e as Error)?.message || ''}`;
      if (info.includes('too-many-requests')) return await reject('tooMany');
      if (info.includes('network') || info.includes('unavailable')) return await reject('networkErr');
      return await reject('loginErr');
    } finally {
      signingIn.current = false;
    }
  };

  const signOut = async () => {
    const s = await loadSession();
    track('logout');
    stop();
    if (s?.role === 'family') {
      try {
        const r = sessionRef(s.code, s.mobile);
        const snap = await withTimeout(getDoc(r), 4000);
        if (snapExists(snap) && snap.data()?.device === s.device) await withTimeout(deleteDoc(r), 4000);
      } catch {}
    }
    forceSignOut();
  };

  const member = family && mobile ? memberForMobile(family, mobile) : null;

  return (
    <Ctx.Provider value={{ status, uid, code, family, member, adminName, signIn, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
