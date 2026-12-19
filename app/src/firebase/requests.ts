// Mass bookings and prayer requests: sent by a family, answered by the parish office.
import { useEffect, useState } from 'react';
import {
  getFirestore, addDoc, collection, deleteDoc, doc, limit, onSnapshot, orderBy, query, serverTimestamp, updateDoc, where,
  type FirebaseFirestoreTypes
} from '@react-native-firebase/firestore';
import { toDate } from './fs';

export type RequestType = 'mass' | 'prayer';
export type RequestStatus = 'new' | 'accepted' | 'declined' | 'done';
export type ChurchRequest = {
  id: string; type: RequestType; code: string; uid: string; name: string; mobile: string;
  text: string; date: string; time: string; status: RequestStatus; reply: string; createdAt: Date;
};

const all = () => collection(getFirestore(), 'requests');

/** Admins see everyone's latest 300; a family sees its own. */
export function useRequests(role: 'admin' | 'family', uid: string | null): ChurchRequest[] | null {
  const [list, setList] = useState<ChurchRequest[] | null>(null);
  useEffect(() => {
    if (!uid) return;
    const q = role === 'admin' ? query(all(), orderBy('createdAt', 'desc'), limit(300)) : query(all(), where('uid', '==', uid));
    return onSnapshot(q, (qs) => {
      const items: ChurchRequest[] = qs.docs.map((d: FirebaseFirestoreTypes.QueryDocumentSnapshot) => {
        const x = d.data();
        return { ...(x as Omit<ChurchRequest, 'id' | 'createdAt'>), id: d.id, createdAt: toDate(x.createdAt) || new Date() };
      });
      setList(items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
    }, (e) => { console.warn('[requests]', e?.message); setList([]); });
  }, [role, uid]);
  return list;
}

export function useNewRequestCount(isAdmin: boolean): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    if (!isAdmin) return;
    return onSnapshot(query(all(), where('status', '==', 'new')), (qs) => setN(qs.size), (e) => console.warn('[requests]', e?.message));
  }, [isAdmin]);
  return n;
}

export const sendRequest = (r: Pick<ChurchRequest, 'type' | 'code' | 'uid' | 'name' | 'mobile' | 'text' | 'date' | 'time'>) =>
  addDoc(all(), { ...r, status: 'new', reply: '', createdAt: serverTimestamp() });

export const answerRequest = (id: string, status: RequestStatus, reply: string) =>
  updateDoc(doc(all(), id), { status, reply: reply.trim(), answeredAt: serverTimestamp() });

export const withdrawRequest = (id: string) => deleteDoc(doc(all(), id));
