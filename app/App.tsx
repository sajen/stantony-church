import React, { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { NotoSans_400Regular, NotoSans_600SemiBold, NotoSans_700Bold, NotoSans_800ExtraBold } from '@expo-google-fonts/noto-sans';
import { NotoSerif_600SemiBold, NotoSerif_700Bold } from '@expo-google-fonts/noto-serif';
import { NotoSansTamil_400Regular, NotoSansTamil_600SemiBold, NotoSansTamil_700Bold, NotoSansTamil_800ExtraBold } from '@expo-google-fonts/noto-sans-tamil';
import { NotoSerifTamil_600SemiBold, NotoSerifTamil_700Bold } from '@expo-google-fonts/noto-serif-tamil';
import { SettingsProvider, useSettings } from './src/state/SettingsProvider';
import { ToastProvider } from './src/state/ToastProvider';
import { ChurchDataProvider } from './src/firebase/ChurchDataProvider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from './src/firebase/AuthProvider';
import SplashOverlay from './src/components/SplashOverlay';
import { WebFrame } from './src/web/WebFrame';
import RootNavigator from './src/navigation/RootNavigator';
import { cancelWishes, ensurePermission, scheduleDailyVerse, scheduleWishes } from './src/utils/notifications';
import { syncAnnouncementTopic } from './src/utils/push';
import { setAnalyticsLanguage } from './src/utils/analytics';

SplashScreen.preventAutoHideAsync().catch(() => {});

const ASKED_KEY = 'stantony-notif-asked';

/**
 * Keeps the 7:00 AM verses (next 30 days) and the signed-in member's greetings scheduled,
 * in the chosen language. Asks for permission once, on the first start.
 */
function NotificationSync() {
  const { notif, news, lang } = useSettings();
  const { status, member, family } = useAuth();
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    setAnalyticsLanguage(lang);
    (async () => {
      try {
        if (notif || news) {
          const first = !(await AsyncStorage.getItem(ASKED_KEY));
          if (notif) await scheduleDailyVerse(lang, first);
          else await ensurePermission(first);
          if (first) await AsyncStorage.setItem(ASKED_KEY, '1');
        }
      } catch (e) { console.warn('[notif]', (e as Error)?.message); }
      setAsked(true);
    })();
  }, [notif, lang]);

  useEffect(() => {
    syncAnnouncementTopic(news, lang).catch((e) => console.warn('[push]', (e as Error)?.message));
  }, [news, lang]);

  // Only the details the greetings use, so other edits to the record don't reschedule them.
  const wishKey = member ? [member.name, member.dob, member.marital, member.marriage, member.feast, member.head, family?.lastPaid?.getTime()].join('|') : '';
  useEffect(() => {
    const onErr = (e: Error) => console.warn('[wishes]', e?.message);
    if (status === 'family') {
      if (asked && member) scheduleWishes(member, family?.lastPaid || null, lang).catch(onErr);
    } else if (status !== 'loading') {
      cancelWishes().catch(onErr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, wishKey, lang, asked]);
  return null;
}

function Root() {
  const { ready } = useSettings();
  const [fontsLoaded, fontError] = useFonts({
    NotoSans_400Regular, NotoSans_600SemiBold, NotoSans_700Bold, NotoSans_800ExtraBold,
    NotoSerif_600SemiBold, NotoSerif_700Bold,
    NotoSansTamil_400Regular, NotoSansTamil_600SemiBold, NotoSansTamil_700Bold, NotoSansTamil_800ExtraBold,
    NotoSerifTamil_600SemiBold, NotoSerifTamil_700Bold
  });
  const appReady = ready && (fontsLoaded || !!fontError);

  // The website opens straight away; the animated splash is for the phone app.
  const [splashDone, setSplashDone] = useState(Platform.OS === 'web');

  return (
    <>
      {appReady && splashDone && <NotificationSync />}
      {appReady && <RootNavigator />}
      {!splashDone && <SplashOverlay appReady={appReady} onDone={() => setSplashDone(true)} />}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <WebFrame>
      <SettingsProvider>
        <ToastProvider>
          <AuthProvider>
            <ChurchDataProvider>
              <StatusBar style="dark" />
              <Root />
            </ChurchDataProvider>
          </AuthProvider>
        </ToastProvider>
      </SettingsProvider>
      </WebFrame>
    </SafeAreaProvider>
  );
}
