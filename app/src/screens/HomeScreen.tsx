import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GlowCard } from '../components/GlowCard';
import { Icon } from '../components/Icon';
import { Card, SectionTitle } from '../components/ui';
import { LookupModal, type LookupMode } from '../components/LookupModal';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { useAuth } from '../firebase/AuthProvider';
import { useStorageUrl } from '../firebase/useStorageUrl';
import { pick } from '../i18n';
import { TapImage } from '../components/TapImage';
import { verseFor } from '../content/verses';
import { IMG } from '../images';
import type { Slide } from '../firebase/types';
import type { TabScreenProps } from '../navigation/types';

export default function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  const { t, lang } = useSettings();
  const { config, slides, events } = useChurchData();
  const { status, code } = useAuth();
  const insets = useSafeAreaInsets();
  const priestUrl = useStorageUrl(config?.priest?.photoPath);
  const [lookup, setLookup] = useState<LookupMode | null>(null);
  const verse = verseFor(new Date(), lang);
  const isAdmin = status === 'admin';
  const loggedIn = status === 'admin' || status === 'family';
  const focused = useIsFocused();

  const openProfile = () => {
    if (isAdmin) setLookup('search');
    else if (status === 'family' && code) navigation.navigate('Profile', { code });
    else navigation.navigate('Login');
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {focused && <StatusBar style="light" />}
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <GlowCard radius={0} strength={0.28} style={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 74 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={s.avatarRing}>
              <TapImage source={IMG.antonyIcon} fullSource={IMG.antony} downloadable caption={t.antonyFull} style={{ width: 56, height: 56, borderRadius: 28 }} contentFit="cover" contentPosition="top" />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[{ fontSize: 12, color: C.goldLight }, sans(lang, 600)]}>{t.welcome}</Text>
              <Text style={[{ fontSize: 21, lineHeight: 28, color: C.onDark }, serif(lang)]}>{t.appName}</Text>
            </View>
            <Pressable onPress={openProfile} accessibilityRole="button" accessibilityLabel={t.p.profile} style={s.profileBtn}>
              {isAdmin
                ? <Image source={priestUrl ? { uri: priestUrl } : IMG.priest} style={{ width: 40, height: 40, borderRadius: 20 }} contentFit="cover" />
                : <Icon name="person" size={22} color={C.onDark} />}
              {loggedIn && <View style={s.dot} />}
            </Pressable>
          </View>
        </GlowCard>

        {/* Carousel */}
        <Carousel slides={slides} />

        {/* Verse of the day */}
        <Pressable onPress={() => navigation.navigate('Today')} style={[s.card, s.verse]}>
          <Text style={[{ fontSize: 40, lineHeight: 44, color: C.gold }, latin(700)]}>“</Text>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 11.5, color: C.accent, letterSpacing: 0.4 }, sans(lang, 800)]}>{t.verseOfDay}</Text>
            <Text style={[{ fontSize: 15, lineHeight: 23, color: C.text, marginTop: 4 }, serif(lang, 600)]}>{verse.text}</Text>
            <Text style={[{ fontSize: 12, color: C.muted, marginTop: 4 }, sans(lang, 700)]}>{verse.ref}</Text>
          </View>
        </Pressable>

        {/* Admin panel */}
        {isAdmin && (
          <View style={s.admin}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TapImage source={priestUrl ? { uri: priestUrl } : IMG.priest} caption={pick(config?.priest?.name, lang)} style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: C.goldLight }} contentFit="cover" />
              <View style={s.adminBadge}><Text style={[{ fontSize: 10.5, color: C.dark, letterSpacing: 1 }, latin(800)]}>{t.p.admin}</Text></View>
              <Text style={[{ fontSize: 16, color: C.onDark, flexShrink: 1 }, serif(lang)]}>{t.p.adminPanel}</Text>
            </View>
            <Text style={[{ fontSize: 12.5, color: C.onDarkMuted, marginTop: 4 }, sans(lang)]}>{t.p.adminSub}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <Pressable onPress={() => setLookup('create')} style={[s.adminBtn, { backgroundColor: C.goldLight }]}>
                <Text style={[{ fontSize: 13, color: C.dark, textAlign: 'center' }, sans(lang, 800)]}>+ {t.p.create}</Text>
              </Pressable>
              <Pressable onPress={() => setLookup('update')} style={[s.adminBtn, { borderWidth: 1, borderColor: C.goldLine }]}>
                <Text style={[{ fontSize: 13, color: C.onDark, textAlign: 'center' }, sans(lang, 800)]}>{t.p.update}</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Quick actions */}
        <View style={s.quickRow}>
          {[
            { glyph: '✝', label: t.quick.today, go: () => navigation.navigate('Today') },
            { glyph: 'அ', label: t.quick.novena, go: () => navigation.navigate('Prayer', { group: 'antony' }) },
            { glyph: '₹', label: t.quick.donate, go: () => navigation.navigate('Contact') }
          ].map((q) => (
            <Pressable key={q.label} onPress={q.go} style={({ pressed }) => [s.card, s.quick, pressed && { transform: [{ scale: 0.96 }] }]}>
              <View style={s.quickIcon}><Text style={[{ fontSize: 19, color: C.accent }, q.glyph === 'அ' ? serif('ta') : latin(700)]}>{q.glyph}</Text></View>
              <Text style={[{ fontSize: 12.5, lineHeight: 17, color: C.text, textAlign: 'center' }, sans(lang, 700)]}>{q.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Mass timings */}
        {!!config?.massSummary?.length && (
          <View style={{ paddingHorizontal: 16, paddingTop: 18 }}>
            <SectionTitle>{t.massTimes}</SectionTitle>
            <Card style={{ overflow: 'hidden' }}>
              {config.massSummary.map((m, i) => (
                <View key={i} style={[s.row, i > 0 && s.rowBorder]}>
                  <Text style={[{ fontSize: 14, color: C.text }, sans(lang, 700)]}>{pick(m.label, lang)}</Text>
                  <Text style={[{ fontSize: 13, color: C.textMid, textAlign: 'right', flexShrink: 1 }, sans(lang)]}>{pick(m.times, lang)}</Text>
                </View>
              ))}
            </Card>
          </View>
        )}

        {/* Upcoming events */}
        <View style={{ paddingHorizontal: 16, paddingTop: 22 }}>
          <SectionTitle>{t.upcoming}</SectionTitle>
          {events.length === 0 && <Text style={[{ color: C.muted, fontSize: 13 }, sans(lang)]}>{t.noEvents}</Text>}
          <View style={{ gap: 10 }}>
            {events.slice(0, 5).map((e) => (
              <View key={e.id} style={[s.card, s.event]}>
                <View style={s.eventDate}>
                  <Text style={[{ fontSize: 10, color: C.goldLight, letterSpacing: 1 }, sans(lang, 800)]}>{t.monthsShort[e.date.getMonth()]}</Text>
                  <Text style={[{ fontSize: 21, color: C.onDark, lineHeight: 24 }, latin(700)]}>{e.date.getDate()}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[{ fontSize: 14, lineHeight: 19, color: C.text }, sans(lang, 700)]}>{pick(e.title, lang)}</Text>
                  <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{pick(e.detail, lang)}</Text>
                </View>
                {!!e.imagePath && <EventImage path={e.imagePath} caption={pick(e.title, lang)} />}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <LookupModal mode={lookup} onClose={() => setLookup(null)} />
    </View>
  );
}

function EventImage({ path, caption }: { path: string; caption: string }) {
  const url = useStorageUrl(path);
  if (!url) return null;
  return <TapImage source={{ uri: url }} downloadable caption={caption} style={{ width: 54, height: 54, borderRadius: 12 }} contentFit="cover" />;
}

function SlideImage({ slide, index, width }: { slide: Slide; index: number; width: number }) {
  const { lang } = useSettings();
  const url = useStorageUrl(slide.imagePath);
  return (
    <TapImage
      source={url ? { uri: url } : IMG.slides[index % IMG.slides.length]}
      caption={pick(slide.title, lang)}
      downloadable
      containerStyle={{ width, height: 220 }}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      transition={200}
    >
      <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 1 1">
        <Defs>
          <LinearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.45" stopColor={C.scrim} stopOpacity="0" />
            <Stop offset="1" stopColor={C.scrim} stopOpacity="0.78" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="1" height="1" fill="url(#shade)" />
      </Svg>
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: 30 }}>
        <Text style={[{ fontSize: 18, lineHeight: 24, color: C.onDark }, serif(lang)]}>{pick(slide.title, lang)}</Text>
        <Text style={[{ fontSize: 12.5, color: C.onDarkSoft, marginTop: 2 }, sans(lang)]}>{pick(slide.subtitle, lang)}</Text>
      </View>
    </TapImage>
  );
}

function Carousel({ slides }: { slides: Slide[] }) {
  const { width: screenW } = useWindowDimensions();
  const width = screenW - 32;
  const ref = useRef<ScrollView>(null);
  const [index, setIndex] = useState(0);
  const focused = useIsFocused();
  const count = slides.length;

  useEffect(() => {
    if (!focused || count < 2) return;
    const id = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % count;
        ref.current?.scrollTo({ x: next * width, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(id);
  }, [focused, count, width]);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  if (!count) return <View style={[s.carousel, { height: 220, marginHorizontal: 16 }]} />;

  return (
    <View style={[s.carousel, { marginHorizontal: 16 }]}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onEnd}>
        {slides.map((sl, i) => <SlideImage key={sl.id} slide={sl} index={i} width={width} />)}
      </ScrollView>
      <View style={s.dots}>
        {slides.map((sl, i) => (
          <Pressable
            key={sl.id}
            hitSlop={8}
            onPress={() => { setIndex(i); ref.current?.scrollTo({ x: i * width, animated: true }); }}
            style={{ height: 6, width: i === index ? 22 : 6, borderRadius: 3, backgroundColor: C.goldLight, opacity: i === index ? 1 : 0.5 }}
          />
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  avatarRing: { width: 62, height: 62, borderRadius: 31, backgroundColor: C.bg, padding: 3, borderWidth: 2, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  profileBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.goldLineMid, backgroundColor: C.tintLight, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' },
  dot: { position: 'absolute', top: 2, right: 2, width: 11, height: 11, borderRadius: 6, backgroundColor: C.goldLight, borderWidth: 2, borderColor: C.accent },
  carousel: { marginTop: -56, borderRadius: 22, overflow: 'hidden', backgroundColor: C.imagePlaceholder, elevation: 6, shadowColor: C.deep, shadowOpacity: 0.25, shadowRadius: 15, shadowOffset: { width: 0, height: 14 } },
  dots: { position: 'absolute', bottom: 12, left: 18, flexDirection: 'row', gap: 6 },
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border },
  verse: { marginHorizontal: 16, marginTop: 16, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 16, flexDirection: 'row', gap: 14 },
  admin: { marginHorizontal: 16, marginTop: 12, borderRadius: 20, backgroundColor: C.dark, padding: 16 },
  adminBadge: { backgroundColor: C.goldLight, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  adminBtn: { flex: 1, minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 6 },
  quickRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 14 },
  quick: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 6, minHeight: 96 },
  quickIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
  rowBorder: { borderTopWidth: 1, borderTopColor: C.divider },
  event: { flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12 },
  eventDate: { width: 54, borderRadius: 14, backgroundColor: C.accent, paddingVertical: 7, alignItems: 'center' }
});
