// Daily verse at 6:00 AM, scheduled on the phone (no server).
// We schedule the next 30 days, each with that day's verse, and refresh on every app start.
// (iOS allows 64 pending notifications, so 30 is safe.)
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { STRINGS, type Lang } from '../i18n';
import { verseFor } from '../content/verses';

const CHANNEL = 'daily-verse';
const DAYS_AHEAD = 30;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

export async function ensurePermission(ask: boolean): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

export async function cancelDailyVerse() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function scheduleDailyVerse(lang: Lang, askPermission = false): Promise<boolean> {
  const ok = await ensurePermission(askPermission);
  if (!ok) return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Daily verse',
      importance: Notifications.AndroidImportance.DEFAULT
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  const t = STRINGS[lang];
  const now = new Date();
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 6, 0, 0);
    if (at <= now) continue;
    const v = verseFor(at, lang);
    await Notifications.scheduleNotificationAsync({
      content: { title: t.verseOfDay, body: `${v.text} — ${v.ref}` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: CHANNEL }
    });
  }
  return true;
}
