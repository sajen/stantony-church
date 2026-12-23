// Parish announcements. Saving one makes the sendAnnouncement Cloud Function push it to every phone.
// Each has an end time (`until`); after it the announcement is no longer shown (admins still see it, marked ended).
import { useEffect, useState } from 'react';
import {
  getFirestore, addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, Timestamp,
  type FirebaseFirestoreTypes
} from '@react-native-firebase/firestore';
import { toDate } from './fs';
import { useNow } from '../utils/nextMass';
import type { Localized } from '../i18n';

export type Announcement = { id: string; title: Localized; body: Localized; at: Date; until: Date | null };

export const isLive = (a: Announcement, now: Date) => !a.until || a.until > now;

/** Newest first. Ended announcements are left out unless `withEnded` (the admin's list). */
export function useAnnouncements(withEnded = false): Announcement[] | null {
  const [list, setList] = useState<Announcement[] | null>(null);
  const now = useNow();
  useEffect(() => onSnapshot(
    query(collection(getFirestore(), 'announcements'), orderBy('at', 'desc'), limit(50)),
    (qs) => setList(qs.docs.map((d: FirebaseFirestoreTypes.QueryDocumentSnapshot) => {
      const x = d.data();
      return { id: d.id, title: x.title || {}, body: x.body || {}, at: toDate(x.at) || new Date(), until: toDate(x.until) };
    })),
    (e) => { console.warn('[announcements]', e?.message); setList([]); }
  ), []);
  return list && (withEnded ? list : list.filter((a) => isLive(a, now)));
}

export const sendAnnouncement = (a: { title: Localized; body: Localized; until: Date }, adminUid: string) =>
  addDoc(collection(getFirestore(), 'announcements'), { ...a, until: Timestamp.fromDate(a.until), by: adminUid, at: serverTimestamp() });

export const deleteAnnouncement = (id: string) => deleteDoc(doc(getFirestore(), 'announcements', id));
