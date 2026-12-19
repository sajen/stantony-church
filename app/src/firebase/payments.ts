// Subscription payments: families/{CODE}/payments. The family record keeps the latest one
// in lastPaid / amount, which the "paid / due" badges and reminders use.
import { useEffect, useState } from 'react';
import {
  getFirestore, collection, doc, onSnapshot, orderBy, query, serverTimestamp, Timestamp, writeBatch,
  type FirebaseFirestoreTypes
} from '@react-native-firebase/firestore';
import { toDate } from './fs';
import { ymdToDate } from '../utils/dates';
import type { Family } from './types';

export type Payment = { id: string; amount: number; paidOn: Date; note: string };

const paymentsOf = (code: string) => collection(getFirestore(), 'families', code, 'payments');

export function usePayments(code: string | undefined): Payment[] {
  const [list, setList] = useState<Payment[]>([]);
  useEffect(() => {
    setList([]);
    if (!code) return;
    return onSnapshot(query(paymentsOf(code), orderBy('paidOn', 'desc')), (qs) => {
      setList(qs.docs.map((d: FirebaseFirestoreTypes.QueryDocumentSnapshot) => {
        const x = d.data();
        return { id: d.id, amount: Number(x.amount) || 0, paidOn: toDate(x.paidOn) || new Date(0), note: x.note || '' };
      }));
    }, (e) => console.warn('[payments]', e?.message));
  }, [code]);
  return list;
}

export async function addPayment(fam: Family, p: { amount: number; paidOn: string; note: string }, adminUid: string) {
  const date = ymdToDate(p.paidOn);
  if (!date) throw new Error('bad date');
  const db = getFirestore();
  const batch = writeBatch(db);
  batch.set(doc(paymentsOf(fam.code)), {
    amount: p.amount, paidOn: Timestamp.fromDate(date), note: p.note.trim(), by: adminUid, at: serverTimestamp()
  });
  if (!fam.lastPaid || date >= fam.lastPaid) {
    batch.update(doc(db, 'families', fam.code), { lastPaid: Timestamp.fromDate(date), amount: p.amount });
  }
  await batch.commit();
}

/** Removes a payment entered by mistake; the family falls back to its next latest payment. */
export async function deletePayment(fam: Family, p: Payment, all: Payment[]) {
  const db = getFirestore();
  const batch = writeBatch(db);
  batch.delete(doc(db, 'families', fam.code, 'payments', p.id));
  if (fam.lastPaid && fam.lastPaid.getTime() === p.paidOn.getTime()) {
    const next = all.find((x) => x.id !== p.id);
    batch.update(doc(db, 'families', fam.code), {
      lastPaid: next ? Timestamp.fromDate(next.paidOn) : null,
      amount: next ? next.amount : fam.amount
    });
  }
  await batch.commit();
}
