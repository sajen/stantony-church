import React, { useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { Text } from '../components/AppText';
import { NavigationContainer, DefaultTheme, useNavigationContainerRef, type LinkingOptions } from '@react-navigation/native';
import { STRINGS } from '../i18n';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon, type IconName } from '../components/Icon';
import { C, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { listenForAnnouncements } from '../utils/push';
import { trackScreen } from '../utils/analytics';
import type { RootStackParamList, TabParamList } from './types';
import { READ_MAX, useWide } from '../web/layout';
import { WebHeader } from '../web/WebHeader';
import { useAuth } from '../firebase/AuthProvider';

import HomeScreen from '../screens/HomeScreen';
import PrayerScreen from '../screens/PrayerScreen';
import ContactScreen from '../screens/ContactScreen';
import AboutScreen from '../screens/AboutScreen';
import TodayScreen from '../screens/TodayScreen';
import ReaderScreen from '../screens/ReaderScreen';
import SongsScreen from '../screens/SongsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AdminScreen from '../screens/AdminScreen';
import DirectoryScreen from '../screens/DirectoryScreen';
import ImportScreen from '../screens/ImportScreen';
import RequestsScreen from '../screens/RequestsScreen';
import AnnouncementsScreen from '../screens/AnnouncementsScreen';
import ContentScreen from '../screens/ContentScreen';
import EditorScreen from '../screens/EditorScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TAB_ICONS: Record<keyof TabParamList, IconName> = {
  Home: 'home', Prayer: 'prayer', Contact: 'contact', About: 'about', Settings: 'gear'
};
const TAB_KEYS: Record<keyof TabParamList, 'home' | 'prayer' | 'contact' | 'about' | 'settings'> = {
  Home: 'home', Prayer: 'prayer', Contact: 'contact', About: 'about', Settings: 'settings'
};

function Tabs() {
  const { t, lang } = useSettings();
  const insets = useSafeAreaInsets();
  const android = Platform.OS === 'android';
  const wide = useWide();   // laptop: the WebHeader menu replaces the tab bar
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        ...(wide ? { tabBarStyle: { display: 'none' } } : {}),
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.muted,
        ...(wide ? {} : { tabBarStyle: {
          backgroundColor: android ? C.tabBar : C.tabBarIos,
          borderTopColor: C.border,
          // Content height plus the gesture bar / home indicator. The library adds the bottom padding itself.
          height: (android ? 70 : 60) + insets.bottom,
          paddingTop: android ? 8 : 6
        } }),
        tabBarLabel: ({ focused, color }) => (
          <Text numberOfLines={1} style={[{ fontSize: 10.5, color, marginTop: android ? 2 : 0 }, sans(lang, focused ? 800 : 600)]}>
            {t.tabs[TAB_KEYS[route.name]]}
          </Text>
        ),
        tabBarIcon: ({ focused, color }) => (
          <View style={android
            ? { width: 58, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: focused ? C.soft : 'transparent' }
            : { height: 28, justifyContent: 'center' }}>
            <Icon name={TAB_ICONS[route.name]} color={color} size={22} />
          </View>
        )
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Prayer" component={PrayerScreen} />
      <Tab.Screen name="Contact" component={ContactScreen} />
      <Tab.Screen name="About" component={AboutScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// Website addresses (/prayer, /contact, …). Phones ignore these. DONATE_URL in config.ts uses /contact.
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [],
  enabled: Platform.OS === 'web',
  config: {
    // A page opened by its address still has Home under it, so Back and "sign out" work.
    initialRouteName: 'Tabs',
    screens: {
      Tabs: { path: '', screens: { Home: '', Prayer: 'prayer', Contact: 'contact', About: 'about', Settings: 'settings' } },
      Reader: 'prayer/:id',
      Today: 'today',
      Songs: 'songs',
      Login: 'login',
      Profile: 'family/:code',
      Admin: 'admin',
      Directory: 'admin/directory',
      Import: 'admin/import',
      Requests: 'requests',
      Announcements: 'announcements',
      Content: 'admin/content',
      Editor: { path: 'admin/family/:code', parse: { isNew: (v: string) => v === 'true' } }
    }
  }
};

/** Browser tab and Google title for a page, in English (the Tamil name is in the page itself). */
function pageTitle(route?: string): string {
  const en = STRINGS.en;
  const names: Record<string, string> = {
    Prayer: en.prayers, Reader: en.prayers, Songs: en.songs, Contact: en.contactTitle, About: en.history,
    Today: en.quick.today, Settings: en.settings, Login: en.p.signIn
  };
  const name = route ? names[route] : '';
  return name ? `${name} · St. Antony Church, West Tambaram` : 'St. Antony Church, West Tambaram · புனித அந்தோணியார் ஆலயம்';
}

const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.bg, primary: C.accent, card: C.bg, text: C.text, border: C.border } };

export default function RootNavigator() {
  const nav = useNavigationContainerRef();
  const [ready, setReady] = useState(false);
  useEffect(() => (ready ? listenForAnnouncements(() => nav.navigate('Announcements')) : undefined), [ready, nav]);
  const last = useRef<string | undefined>(undefined);
  const wide = useWide();
  const [route, setRoute] = useState<string | undefined>();
  const { status } = useAuth();
  // Website: a signed-out visitor on a members' or admin page (opened by its address) goes to sign-in.
  useEffect(() => {
    if (Platform.OS !== 'web' || status !== 'signedOut' || !ready || !route) return;
    if (['Admin', 'Directory', 'Import', 'Content', 'Editor', 'Requests', 'Profile'].includes(route)) nav.navigate('Login');
  }, [status, route, ready, nav]);
  // Google Analytics screen_view: route name only, never its parameters (they hold family codes).
  const onScreen = () => {
    const name = nav.getCurrentRoute()?.name;
    if (name && name !== last.current) trackScreen(name);
    last.current = name;
    setRoute(name);
  };
  return (
    <NavigationContainer ref={nav} theme={navTheme} linking={linking} documentTitle={{ formatter: (_, r) => pageTitle(r?.name) }} onReady={() => { onScreen(); setReady(true); }} onStateChange={onScreen}>
      <View style={{ flex: 1 }}>
      {wide && <WebHeader nav={nav} route={route} />}
      <Stack.Navigator
        screenOptions={({ route: r }) => ({
          headerShown: false,
          // Laptop: pushed pages (prayer reader, forms, admin) at a readable width in the middle.
          contentStyle: wide && r.name !== 'Tabs'
            ? { backgroundColor: C.bg, width: '100%', maxWidth: READ_MAX, alignSelf: 'center' }
            : { backgroundColor: C.bg }
        })}
      >
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="Reader" component={ReaderScreen} />
        <Stack.Screen name="Today" component={TodayScreen} />
        <Stack.Screen name="Songs" component={SongsScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Admin" component={AdminScreen} />
        <Stack.Screen name="Directory" component={DirectoryScreen} />
        <Stack.Screen name="Import" component={ImportScreen} />
        <Stack.Screen name="Requests" component={RequestsScreen} />
        <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
        <Stack.Screen name="Content" component={ContentScreen} />
        <Stack.Screen name="Editor" component={EditorScreen} options={{ gestureEnabled: false }} />
      </Stack.Navigator>
      </View>
    </NavigationContainer>
  );
}
