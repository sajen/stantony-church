// Parish announcements. Saving one makes the sendAnnouncement Cloud Function push it to every phone.
import { useEffect, useState } from 'react';
import {
  getFirestore, addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp,
  type FirebaseFirestoreTypes
} from '@react-native-firebase/firestore';
import { toDate } from './fs';
import type { Localized } from '../i18n';

export type Announcement = { id: string; title: Localized; body: Localized; at: Date };

export function useAnnouncements(max = 50): Announcement[] | null {
  const [list, setList] = useState<Announcement[] | null>(null);
  useEffect(() => onSnapshot(
    query(collection(getFirestore(), 'announcements'), orderBy('at', 'desc'), limit(max)),
    (qs) => setList(qs.docs.map((d: FirebaseFirestoreTypes.QueryDocumentSnapshot) => {
      const x = d.data();
      return { id: d.id, title: x.title || {}, body: x.body || {}, at: toDate(x.at) || new Date() };
    })),
    (e) => { console.warn('[announcements]', e?.message); setList([]); }
  ), [max]);
  return list;
}

export const sendAnnouncement = (a: { title: Localized; body: Localized }, adminUid: string) =>
  addDoc(collection(getFirestore(), 'announcements'), { ...a, by: adminUid, at: serverTimestamp() });

export const deleteAnnouncement = (id: string) => deleteDoc(doc(getFirestore(), 'announcements', id));
