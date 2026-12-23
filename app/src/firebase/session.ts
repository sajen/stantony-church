// Who is signed in on this phone, kept in the phone's secure storage (Keystore / Keychain).
// A member may be signed in on one phone at a time: families/{CODE}/sessions/{mobile} holds
// the `device` value of the latest login, and a phone whose value differs signs out.
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { digitsOnly, sameMobile } from './authHelpers';
import type { Family, Member } from './types';

export type Session =
  | { role: 'admin'; uid: string }
  | { role: 'family'; uid: string; code: string; mobile: string; device: string };

const KEY = 'stantony.session';
const DEFAULT_PASSWORD_KEY = 'stantony.defaultPassword';

// The website keeps it in the browser's storage (no secure store there). It holds no password.
const web = Platform.OS === 'web';
const store = {
  get: (k: string) => (web ? Promise.resolve(window.localStorage.getItem(k)) : SecureStore.getItemAsync(k)),
  set: (k: string, v: string) => (web ? Promise.resolve(window.localStorage.setItem(k, v)) : SecureStore.setItemAsync(k, v)),
  del: (k: string) => (web ? Promise.resolve(window.localStorage.removeItem(k)) : SecureStore.deleteItemAsync(k))
};

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await store.get(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch { return null; }
}
export const saveSession = (s: Session) => store.set(KEY, JSON.stringify(s));
export const clearSession = () => store.del(KEY).catch(() => {});

/** The parish's usual starting password, remembered only on this admin's phone (never in a browser). */
export const loadDefaultPassword = async () => (Platform.OS === 'web' ? null : SecureStore.getItemAsync(DEFAULT_PASSWORD_KEY).catch(() => null));
export const saveDefaultPassword = async (p: string) => { if (Platform.OS !== 'web') await SecureStore.setItemAsync(DEFAULT_PASSWORD_KEY, p); };

export const mobileKey = (mobile: string) => digitsOnly(mobile).slice(-10);

export function newDeviceValue(): string {
  const part = () => Math.random().toString(36).slice(2, 12);
  return `${Date.now().toString(36)}-${part()}${part()}`;
}

/**
 * The member a mobile number belongs to. If several share it (a child listed with a parent's
 * number), the head comes first. The family's own number counts as the head's.
 */
export function memberForMobile(family: Family, mobile: string): Member | null {
  const matches = family.members.filter((m) => sameMobile(m.mobile, mobile));
  if (matches.length) return matches.find((m) => m.head) || matches[0];
  if (!sameMobile(family.mobile, mobile)) return null;
  return family.members.find((m) => m.head) || family.members[0] || null;
}

export const mobileBelongs = (family: Family, mobile: string) =>
  sameMobile(family.mobile, mobile) || family.members.some((m) => sameMobile(m.mobile, mobile));
