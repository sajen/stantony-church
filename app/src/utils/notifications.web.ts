// Website: the 7 AM verse and the greetings are phone notifications only.
import type { Lang } from '../i18n';
import type { Member } from '../firebase/types';

export async function ensurePermission(_ask: boolean): Promise<boolean> { return false; }
export async function cancelDailyVerse() {}
export async function scheduleDailyVerse(_lang: Lang, _askPermission = false) {}
export async function cancelWishes() {}
export async function scheduleWishes(_m: Member, _lastPaid: Date | null, _lang: Lang) {}
