// Admin-only family operations.
import { getApp, getApps, initializeApp } from '@react-native-firebase/app';
import type { ReactNativeFirebase } from '@react-native-firebase/app';
import {
  getAuth, createUserWithEmailAndPassword, signOut
} from '@react-native-firebase/auth';
import {
  getFirestore, doc, getDoc, setDoc, serverTimestamp, Timestamp
} from '@react-native-firebase/firestore';
import { codeToEmail, digitsOnly, normalizeCode } from './authHelpers';
import { familyFromDoc, snapExists } from './fs';
import type { Family, Member } from './types';
import { emptyMember } from './types';

/** Editor form state: everything as text, the way the inputs hold it. */
export type FamilyDraft = {
  code: string;
  name: string;
  mobile: string;
  password: string;      // only used when creating a new family
  anbiyam: string;
  address: string;
  lastPaid: string;      // 'YYYY-MM-DD' or ''
  amount: string;
  members: Member[];
  uid: string;
};

export function newDraft(code: string): FamilyDraft {
  return {
    code: normalizeCode(code), name: '', mobile: '', password: '', anbiyam: '', address: '',
    lastPaid: '', amount: '', members: [emptyMember({ head: true })], uid: ''
  };
}

export function draftFromFamily(f: Family): FamilyDraft {
  const d = f.lastPaid;
  const ymd = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
  return {
    code: f.code, name: f.name, mobile: f.mobile, password: '', anbiyam: f.anbiyam, address: f.address,
    lastPaid: ymd, amount: f.amount == null ? '' : String(f.amount),
    members: f.members.map((m) => ({ ...m })), uid: f.uid
  };
}

export async function fetchFamily(code: string): Promise<Family | null> {
  const c = normalizeCode(code);
  if (!c) return null;
  const snap = await getDoc(doc(getFirestore(), 'families', c));
  return snapExists(snap) ? familyFromDoc(c, snap.data()) : null;
}

/** A second Firebase app so creating a family login doesn't sign the admin out. */
async function secondaryApp(): Promise<ReactNativeFirebase.FirebaseApp> {
  const existing = getApps().find((a) => a.name === 'secondary');
  if (existing) return existing;
  const o = getApp().options;
  return initializeApp(
    {
      apiKey: o.apiKey,
      appId: o.appId,
      projectId: o.projectId,
      messagingSenderId: o.messagingSenderId,
      storageBucket: o.storageBucket,
      databaseURL: o.databaseURL || `https://${o.projectId}-default-rtdb.firebaseio.com`
    },
    'secondary'
  );
}

export class SaveError extends Error {
  constructor(public key: 'errCodeTaken' | 'errSave') { super(key); }
}

/**
 * Create or update a family. For a new family, a Firebase Auth login is created first
 * (code → hidden email, with the initial password), then the record is written.
 */
export async function saveFamily(draft: FamilyDraft, isNew: boolean, adminUid: string): Promise<string> {
  const db = getFirestore();
  const code = normalizeCode(draft.code);
  const ref = doc(db, 'families', code);

  const lastPaid = draft.lastPaid ? Timestamp.fromDate(new Date(`${draft.lastPaid}T00:00:00`)) : null;
  const amount = draft.amount.trim() === '' ? null : Number(draft.amount);
  const members = draft.members.map((m) => ({
    ...m,
    name: m.name.trim(),
    relation: m.head ? '' : m.relation.trim(),
    marriage: m.marital === 'S' ? '' : m.marriage,
    mobile: digitsOnly(m.mobile)
  }));
  const base = {
    code,
    name: draft.name.trim(),
    mobile: digitsOnly(draft.mobile),
    anbiyam: draft.anbiyam.trim(),
    address: draft.address.trim(),
    lastPaid,
    amount: Number.isFinite(amount as number) ? amount : null,
    members,
    updatedAt: serverTimestamp(),
    updatedBy: adminUid
  };

  if (!isNew) {
    if (!draft.uid) throw new SaveError('errSave');
    await setDoc(ref, { ...base, uid: draft.uid }, { merge: true });
    return code;
  }

  const app2 = await secondaryApp();
  const auth2 = getAuth(app2);
  let uid: string;
  let created: { delete: () => Promise<void> } | null = null;
  try {
    const cred = await createUserWithEmailAndPassword(auth2, codeToEmail(code), draft.password);
    uid = cred.user.uid;
    created = cred.user;
  } catch (e) {
    const c = (e as { code?: string })?.code || '';
    throw new SaveError(c.includes('email-already-in-use') ? 'errCodeTaken' : 'errSave');
  }

  try {
    await setDoc(ref, { ...base, uid, createdAt: serverTimestamp() });
  } catch (e) {
    // Don't leave a login without a record.
    try { await created?.delete(); } catch {}
    throw new SaveError('errSave');
  } finally {
    try { await signOut(auth2); } catch {}
  }
  return code;
}
