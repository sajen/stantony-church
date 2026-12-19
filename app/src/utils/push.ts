// Announcements pushed by the parish office (Firebase Cloud Messaging topics, one per language).
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  getMessaging, subscribeToTopic, unsubscribeFromTopic, onMessage, onNotificationOpenedApp, getInitialNotification
} from '@react-native-firebase/messaging';
import type { Lang } from '../i18n';

const CHANNEL = 'announcements'; // also in firebase-setup/functions/index.js
const topic = (l: Lang) => `news_${l}`;

export async function syncAnnouncementTopic(on: boolean, lang: Lang) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Announcements', importance: Notifications.AndroidImportance.HIGH });
  }
  const m = getMessaging();
  await Promise.all((['ta', 'en'] as const).map((l) =>
    on && l === lang ? subscribeToTopic(m, topic(l)) : unsubscribeFromTopic(m, topic(l))));
}

/** Shows announcements that arrive while the app is open, and reports taps. Returns a stop function. */
export function listenForAnnouncements(onOpen: () => void): () => void {
  const m = getMessaging();
  const isNews = (msg: { data?: Record<string, unknown> } | null) => msg?.data?.kind === 'announcement';
  const stops = [
    onMessage(m, async (msg) => {
      if (!isNews(msg) || !msg.notification) return;
      await Notifications.scheduleNotificationAsync({
        identifier: 'news-now',
        content: { title: msg.notification.title || '', body: msg.notification.body || '', data: { kind: 'announcement' } },
        trigger: Platform.OS === 'android' ? { channelId: CHANNEL } : null
      });
    }),
    onNotificationOpenedApp(m, (msg) => { if (isNews(msg)) onOpen(); })
  ];
  const tap = Notifications.addNotificationResponseReceivedListener((r) => {
    if (r.notification.request.content.data?.kind === 'announcement') onOpen();
  });
  getInitialNotification(m).then((msg) => { if (isNews(msg)) onOpen(); }).catch(() => {});
  return () => { stops.forEach((f) => f()); tap.remove(); };
}
