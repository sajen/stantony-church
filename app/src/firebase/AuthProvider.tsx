// Family / admin sign-in state.
// - Admin: has a document at admins/{uid}.
// - Family: email maps back to a family code; its record is live from families/{code}.
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut as fbSignOut
} from '@react-native-firebase/auth';
import { getFirestore, doc, getDoc, onSnapshot } from '@react-native-firebase/firestore';
import { codeToEmail, emailToCode, normalizeCode, sameMobile } from './authHelpers';
import { familyFromDoc, snapExists } from './fs';
import type { Family } from './types';

type Status = 'loading' | 'signedOut' | 'family' | 'admin';
export type LoginError = 'loginErr' | 'tooMany' | 'networkErr';

type AuthState = {
  status: Status;
  uid: string | null;
  code: string | null;
  family: Family | null;          // the signed-in family's own record
  adminName: string | null;
  signIn: (code: string, mobile: string, password: string) => Promise<{ ok: true; role: 'family' | 'admin' } | { ok: false; error: LoginError }>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState>(null as unknown as AuthState);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [uid, setUid] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [family, setFamily] = useState<Family | null>(null);
  const [adminName, setAdminName] = useState<string | null>(null);
  const familyUnsub = useRef<(() => void) | null>(null);

  useEffect(() => {
    const auth = getAuth();
    const db = getFirestore();
    const stopFamily = () => { familyUnsub.current?.(); familyUnsub.current = null; };

    const unsub = onAuthStateChanged(auth, async (user) => {
      stopFamily();
      setFamily(null);
      setAdminName(null);
      if (!user) {
        setUid(null); setCode(null); setStatus('signedOut');
        return;
      }
      setStatus('loading');
      setUid(user.uid);
      const userCode = emailToCode(user.email);
      setCode(userCode || null);
      try {
        const adminSnap = await getDoc(doc(db, 'admins', user.uid));
        if (snapExists(adminSnap)) {
          setAdminName((adminSnap.data()?.name as string) || 'Admin');
          setStatus('admin');
          return;
        }
      } catch (e) {
        // Offline with nothing cached: treat as family for now; rules still protect admin writes.
        console.warn('[auth] admin check failed', (e as Error)?.message);
      }
      if (!userCode) { await fbSignOut(auth); return; }
      setStatus('family');
      familyUnsub.current = onSnapshot(
        doc(db, 'families', userCode),
        (snap) => setFamily(snapExists(snap) ? familyFromDoc(userCode, snap.data()) : null),
        (e) => {
          console.warn('[auth] family listener', e?.message);
          // Record removed or access revoked: sign out.
          if ((e as { code?: string })?.code === 'firestore/permission-denied') fbSignOut(auth);
        }
      );
    });
    return () => { stopFamily(); unsub(); };
  }, []);

  const signIn: AuthState['signIn'] = async (rawCode, mobile, password) => {
    const auth = getAuth();
    const db = getFirestore();
    const c = normalizeCode(rawCode);
    if (!c || !password) return { ok: false, error: 'loginErr' };
    try {
      const cred = await signInWithEmailAndPassword(auth, codeToEmail(c), password);
      const adminSnap = await getDoc(doc(db, 'admins', cred.user.uid));
      if (snapExists(adminSnap)) {
        if (!sameMobile(adminSnap.data()?.mobile || '', mobile)) { await fbSignOut(auth); return { ok: false, error: 'loginErr' }; }
        return { ok: true, role: 'admin' };
      }
      const famSnap = await getDoc(doc(db, 'families', c));
      if (!snapExists(famSnap) || !sameMobile(famSnap.data()?.mobile || '', mobile)) {
        await fbSignOut(auth);
        return { ok: false, error: 'loginErr' };
      }
      return { ok: true, role: 'family' };
    } catch (e) {
      const codeStr = (e as { code?: string })?.code || '';
      try { if (auth.currentUser) await fbSignOut(auth); } catch {}
      if (codeStr.includes('too-many-requests')) return { ok: false, error: 'tooMany' };
      if (codeStr.includes('network')) return { ok: false, error: 'networkErr' };
      return { ok: false, error: 'loginErr' };
    }
  };

  const signOut = async () => { await fbSignOut(getAuth()); };

  return (
    <Ctx.Provider value={{ status, uid, code, family, adminName, signIn, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
