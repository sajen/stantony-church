// Laptop layout: the menu bar across the top (instead of the bottom tabs).
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { Image } from 'expo-image';
import type { NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { Icon } from '../components/Icon';
import { C, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useAuth } from '../firebase/AuthProvider';
import { IMG } from '../images';

type Item = { key: string; label: string; go: () => void };

export function WebHeader({ nav, route }: { nav: NavigationContainerRefWithCurrent<ReactNavigation.RootParamList>; route?: string }) {
  const { t, lang, setLang } = useSettings();
  const { status } = useAuth();
  const ready = () => nav.isReady();
  const tab = (screen: 'Home' | 'Prayer' | 'Contact' | 'About') => () => ready() && nav.navigate('Tabs', { screen });

  const items: Item[] = [
    { key: 'Home', label: t.tabs.home, go: tab('Home') },
    { key: 'Prayer', label: t.tabs.prayer, go: tab('Prayer') },
    { key: 'Songs', label: t.songs, go: () => ready() && nav.navigate('Songs') },
    { key: 'Announcements', label: t.news.title, go: () => ready() && nav.navigate('Announcements') },
    { key: 'Contact', label: t.tabs.contact, go: tab('Contact') },
    { key: 'About', label: t.tabs.about, go: tab('About') }
  ];
  // Laptop: only the parish office signs in here; families use their phones.
  const account = status === 'admin'
    ? { label: t.p.adminPanel, go: () => ready() && nav.navigate('Admin'), on: route === 'Admin' }
    : { label: t.p.signIn, go: () => ready() && nav.navigate('Login'), on: route === 'Login' };

  return (
    <View style={s.bar}>
      <View style={s.inner}>
        <Pressable onPress={tab('Home')} accessibilityRole="link" accessibilityLabel={t.appName} style={s.brand}>
          <Image source={IMG.antonyIcon} style={s.logo} contentFit="cover" contentPosition="top" />
        </Pressable>

        <View style={s.menu}>
          {items.map((it) => {
            const on = route === it.key;
            return (
              <Pressable key={it.key} onPress={it.go} accessibilityRole="link" style={(state) => [s.link, (on || (state as { hovered?: boolean }).hovered) && s.linkOn]}>
                <Text style={[{ fontSize: 14, color: on ? C.goldLight : C.onDark }, sans(lang, on ? 800 : 600)]}>{it.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={s.right}>
          <Pressable onPress={() => setLang(lang === 'ta' ? 'en' : 'ta')} accessibilityRole="button" accessibilityLabel={t.appLanguage} style={s.lang}>
            <Text style={[{ fontSize: 13, color: C.onDark }, sans(lang === 'ta' ? 'en' : 'ta', 700)]}>{lang === 'ta' ? 'English' : 'தமிழ்'}</Text>
          </Pressable>
          <Pressable onPress={account.go} accessibilityRole="button" style={[s.account, account.on && { backgroundColor: C.goldLight }]}>
            <Icon name="person" size={17} color={C.deep} />
            <Text numberOfLines={1} style={[{ fontSize: 13.5, color: C.deep }, sans(lang, 800)]}>{account.label}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { backgroundColor: C.accent, borderBottomWidth: 1, borderBottomColor: C.goldLine },
  inner: { width: '100%', maxWidth: 1140, alignSelf: 'center', paddingHorizontal: 24, height: 66, flexDirection: 'row', alignItems: 'center', gap: 20 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1, minWidth: 0 },
  logo: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: C.gold },
  menu: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  link: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  linkOn: { backgroundColor: C.tintLight },
  right: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lang: { height: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: C.goldLineMid, alignItems: 'center', justifyContent: 'center' },
  account: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: C.soft, flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: 220 }
});
