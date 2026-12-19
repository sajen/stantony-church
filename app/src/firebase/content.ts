// Admin: edit the public church content (events, slides, activities, timings).
import { useEffect, useState } from 'react';
import {
  getFirestore, collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, Timestamp, updateDoc,
  type FirebaseFirestoreTypes
} from '@react-native-firebase/firestore';
import { deletePhoto, uploadPhoto } from './photos';
import { toDate } from './fs';
import type { ChurchConfig } from './types';
import type { Localized } from '../i18n';

export type ContentKind = 'events' | 'slides' | 'activities';
export type ContentItem = {
  id: string; title: Localized; detail: Localized; imagePath: string; active: boolean;
  order: number;       // slides and activities
  date: Date | null;   // events
};

/** All items, hidden ones and past events included. */
export function useContent(kind: ContentKind): ContentItem[] | null {
  const [list, setList] = useState<ContentItem[] | null>(null);
  useEffect(() => {
    setList(null);
    const all = collection(getFirestore(), kind);
    const q = kind === 'events' ? query(all, orderBy('date', 'desc')) : query(all, orderBy('order'));
    return onSnapshot(q, (qs) => setList(qs.docs.map((d: FirebaseFirestoreTypes.QueryDocumentSnapshot) => {
      const x = d.data();
      return {
        id: d.id, title: x.title || {}, detail: (kind === 'slides' ? x.subtitle : x.detail) || {},
        imagePath: x.imagePath || '', active: x.active !== false, order: Number(x.order) || 0, date: toDate(x.date)
      };
    })), (e) => { console.warn('[content]', e?.message); setList([]); });
  }, [kind]);
  return list;
}

const trim = (l: Localized): Localized => ({ en: (l.en || '').trim(), ta: (l.ta || '').trim() });

/** `picked`: new local picture, null = remove, undefined = unchanged. */
export async function saveContent(kind: ContentKind, item: ContentItem, picked: string | null | undefined) {
  const db = getFirestore();
  const ref = item.id ? doc(db, kind, item.id) : doc(collection(db, kind));
  let imagePath = item.imagePath;
  if (picked) {
    // A new name each time: phones cache pictures by path.
    imagePath = `${kind}/${ref.id}-${Date.now().toString(36)}.jpg`;
    await uploadPhoto(imagePath, picked);
  } else if (picked === null) imagePath = '';

  const title = trim(item.title), detail = trim(item.detail);
  const data: Record<string, unknown> = kind === 'activities' ? { title, detail, order: item.order }
    : kind === 'slides' ? { title, subtitle: detail, order: item.order, active: item.active, imagePath }
      : { title, detail, active: item.active, imagePath, date: Timestamp.fromDate(item.date!) };
  await setDoc(ref, data, { merge: true });
  if (item.imagePath && item.imagePath !== imagePath) deletePhoto(item.imagePath);
}

export async function deleteContent(kind: ContentKind, item: ContentItem) {
  await deleteDoc(doc(getFirestore(), kind, item.id));
  if (item.imagePath) deletePhoto(item.imagePath);
}

export const saveTimings = (c: Pick<ChurchConfig, 'massSummary' | 'schedule' | 'novena'>) =>
  updateDoc(doc(getFirestore(), 'config', 'church'), { ...c });
