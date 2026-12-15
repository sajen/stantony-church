import React, { useEffect, useState } from 'react';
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
import { AuthProvider } from './src/firebase/AuthProvider';
import SplashOverlay from './src/components/SplashOverlay';
import RootNavigator from './src/navigation/RootNavigator';
import { scheduleDailyVerse } from './src/utils/notifications';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Keeps the next 30 days of 6:00 AM verse notifications scheduled, in the chosen language. */
function NotificationSync() {
  const { ready, notif, lang } = useSettings();
  useEffect(() => {
    if (!ready || !notif) return;
    scheduleDailyVerse(lang, false).catch((e) => console.warn('[notif]', e?.message));
  }, [ready, notif, lang]);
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

  const [splashDone, setSplashDone] = useState(false);

  return (
    <>
      {appReady && <NotificationSync />}
      {appReady && <RootNavigator />}
      {!splashDone && <SplashOverlay appReady={appReady} onDone={() => setSplashDone(true)} />}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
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
    </SafeAreaProvider>
  );
}
