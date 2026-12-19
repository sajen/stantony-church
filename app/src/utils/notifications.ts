// Notifications scheduled on the phone (no server):
// - Daily verse at 7:00 AM for everyone, unless turned off in Settings. The next 30 days are
//   scheduled, each with that day's verse, and refreshed on every app start.
// - Greetings at 8:00 AM for the signed-in member: birthday, wedding day, their own feast day
//   and the church feasts. Removed on sign-out.
// A family head is also reminded when the subscription falls due.
// (iOS allows 64 pending notifications: 30 verses + at most 14 others is safe.)
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { STRINGS, fill, type Lang } from '../i18n';
import { verseFor } from '../content/verses';
import { FEASTS } from '../content/feasts';
import { ymdToDate } from './dates';
import type { Member } from '../firebase/types';

const VERSE_CHANNEL = 'daily-verse';
const WISH_CHANNEL = 'greetings';
const WISH = 'wish-';              // ID prefix; every other scheduled notification is a verse
const VERSE_HOUR = 7;
const WISH_HOUR = 8;
const DAYS_AHEAD = 30;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

// One change at a time, so a quick sign-in / sign-out or language switch can't interleave.
let queue: Promise<unknown> = Promise.resolve();
function inOrder<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job, job);
  queue = run.catch(() => {});
  return run;
}

export async function ensurePermission(ask: boolean): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

async function cancelWhere(match: (id: string) => boolean) {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(all.filter((n) => match(n.identifier)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}
const isWish = (id: string) => id.startsWith(WISH);

async function channel(id: string, name: string) {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(id, { name, importance: Notifications.AndroidImportance.DEFAULT });
}

const schedule = (identifier: string, channelId: string, date: Date, title: string, body: string) =>
  Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId }
  });

export const cancelDailyVerse = () => inOrder(() => cancelWhere((id) => !isWish(id)));

export const scheduleDailyVerse = (lang: Lang, askPermission = false) => inOrder(async () => {
  if (!(await ensurePermission(askPermission))) return false;
  await channel(VERSE_CHANNEL, 'Daily verse');
  await cancelWhere((id) => !isWish(id));
  const now = new Date();
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, VERSE_HOUR, 0, 0);
    if (at <= now) continue;
    const v = verseFor(at, lang);
    await schedule(`verse-${i}`, VERSE_CHANNEL, at, STRINGS[lang].verseOfDay, `${v.text} — ${v.ref}`);
  }
  return true;
});

export const cancelWishes = () => inOrder(() => cancelWhere(isWish));

/** Next time this falls at 8 AM. 29 February is kept on 28 February in other years. */
function nextOn(dateIn: (year: number) => Date): Date {
  const now = new Date();
  const at = (year: number) => { const d = dateIn(year); d.setHours(WISH_HOUR, 0, 0, 0); return d; };
  const thisYear = at(now.getFullYear());
  return thisYear > now ? thisYear : at(now.getFullYear() + 1);
}
function yearly(month: number, day: number) {
  return (year: number) => {
    const d = new Date(year, month, day);
    return d.getMonth() === month ? d : new Date(year, month + 1, 0);
  };
}

export const scheduleWishes = (member: Member, lastPaid: Date | null, lang: Lang) => inOrder(async () => {
  await cancelWhere(isWish);
  if (!(await ensurePermission(false))) return false;
  const w = STRINGS[lang].wishes;
  await channel(WISH_CHANNEL, 'Greetings');

  const own = async (id: string, date: Date | null, title: string, body: string) => {
    if (!date) return;
    await schedule(`${WISH}${id}`, WISH_CHANNEL, nextOn(yearly(date.getMonth(), date.getDate())), fill(title, { name: member.name }), body);
  };
  await own('birthday', ymdToDate(member.dob), w.birthday, w.birthdayText);
  if (member.marital === 'M') await own('marriage', ymdToDate(member.marriage), w.marriage, w.marriageText);
  await own('feast', member.feast ? ymdToDate(`2024-${member.feast}`) : null, w.feast, w.feastText);
  if (member.head && lastPaid) {
    // On the day it falls due; if that has passed, on the 1st of next month.
    const now = new Date();
    const due = new Date(lastPaid.getFullYear(), lastPaid.getMonth(), lastPaid.getDate() + 366, WISH_HOUR);
    const at = due > now ? due : new Date(now.getFullYear(), now.getMonth() + 1, 1, WISH_HOUR);
    await schedule(`${WISH}due`, WISH_CHANNEL, at, STRINGS[lang].pay.dueTitle, STRINGS[lang].pay.dueText);
  }
  for (const f of FEASTS) {
    await schedule(`${WISH}church-${f.id}`, WISH_CHANNEL, nextOn(f.on), f.title[lang], f.text[lang]);
  }
  return true;
});
