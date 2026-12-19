// Admin views over all families: by anbiyam, by church activity, subscription due.
import { useEffect, useState } from 'react';
import {
  getFirestore, collection, doc, onSnapshot, setDoc, arrayUnion, type FirebaseFirestoreTypes
} from '@react-native-firebase/firestore';
import { familyFromDoc } from './fs';
import type { Family } from './types';

type Doc = FirebaseFirestoreTypes.QueryDocumentSnapshot;

/** Every family, live while the screen is open. Admins only (firestore.rules). */
export function useAllFamilies(): { families: Family[] | null; error: boolean } {
  const [families, setFamilies] = useState<Family[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => onSnapshot(
    collection(getFirestore(), 'families'),
    (qs) => {
      const list = qs.docs.map((d: Doc) => familyFromDoc(d.id, d.data())).filter((f: Family | null): f is Family => !!f);
      setFamilies(list.sort((a: Family, b: Family) => a.code.localeCompare(b.code, 'en', { numeric: true })));
    },
    (e) => { console.warn('[directory]', e?.message); setError(true); }
  ), []);
  return { families, error };
}

const anbiyamDoc = () => doc(getFirestore(), 'config', 'anbiyams');

/** Known anbiyam names, offered in the editor so the same one isn't spelled two ways. */
export function useAnbiyams(): string[] {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => onSnapshot(
    anbiyamDoc(),
    (snap) => setNames(((snap?.data()?.names as string[]) || []).slice().sort((a, b) => a.localeCompare(b))),
    (e) => console.warn('[anbiyams]', e?.message)
  ), []);
  return names;
}

export const addAnbiyam = (name: string) => setDoc(anbiyamDoc(), { names: arrayUnion(name) }, { merge: true });

/** 'St. Joseph  anbiyam' and 'St Joseph Anbiyam' are the same group. */
export const groupKey = (s: string) => s.toLowerCase().replace(/[.,\-_\s]+/g, ' ').trim();

export function matches(f: Family, search: string): boolean {
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return [f.code, f.name, f.mobile, f.anbiyam, f.address, ...f.members.flatMap((m) => [m.name, m.mobile])]
    .some((v) => v.toLowerCase().includes(q));
}
