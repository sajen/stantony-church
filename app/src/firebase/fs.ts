// Small helpers over the React Native Firebase modular API.
import type { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import type { Family, Member } from './types';
import { emptyMember } from './types';

type Snap = FirebaseFirestoreTypes.DocumentSnapshot;

/** `exists` is a method in RNFB v22+, a property in older versions. */
export function snapExists(snap: Snap | null | undefined): boolean {
  if (!snap) return false;
  const e = (snap as unknown as { exists: boolean | (() => boolean) }).exists;
  return typeof e === 'function' ? e.call(snap) : !!e;
}

export function toDate(v: unknown): Date | null {
  if (!v) return null;
  if (v instanceof Date) return v;
  const ts = v as { toDate?: () => Date };
  if (typeof ts.toDate === 'function') return ts.toDate();
  if (typeof v === 'string' || typeof v === 'number') {
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
}

export function familyFromDoc(code: string, data: Record<string, any> | undefined): Family | null {
  if (!data) return null;
  // Records saved before members had IDs get one from their position until the next save.
  const members: Member[] = Array.isArray(data.members) ? data.members.map((m: Partial<Member>, i: number) => emptyMember({ ...m, id: m.id || `m${i}`, activities: Array.isArray(m.activities) ? m.activities : [] })) : [];
  const amount = data.amount === '' || data.amount == null ? null : Number(data.amount);
  return {
    code: data.code || code,
    name: data.name || '',
    mobile: data.mobile || '',
    anbiyam: data.anbiyam || '',
    address: data.address || '',
    amount: Number.isFinite(amount as number) ? (amount as number) : null,
    lastPaid: toDate(data.lastPaid),
    members,
    uid: data.uid || '',
    photoPath: data.photoPath || '',
    photoAt: Number(data.photoAt) || 0
  };
}
