import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Text } from '../components/AppText';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { DONATE_URL, showDonation } from '../config';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { GlowCard } from '../components/GlowCard';
import { Icon } from '../components/Icon';
import { Card, SectionTitle } from '../components/ui';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { useAuth } from '../firebase/AuthProvider';
import { useStorageUrl } from '../firebase/useStorageUrl';
import { fill, pick } from '../i18n';
import { useNewRequestCount } from '../firebase/requests';
import { useAnnouncements } from '../firebase/announcements';
import { fmtDate, fmtTime } from '../utils/dates';
import { nextService, timingRows, useNow } from '../utils/nextMass';
import { TapImage } from '../components/TapImage';
import { verseFor } from '../content/verses';
import { IMG } from '../images';
import type { Slide } from '../firebase/types';
import type { TabScreenProps } from '../navigation/types';
import { Col, Columns, Page, useWide } from '../web/layout';

export default function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  const { t, lang } = useSettings();
  const { config, slides, events } = useChurchData();
  const { status, code } = useAuth();
  const insets = useSafeAreaInsets();
  const priestUrl = useStorageUrl(config?.priest?.photoPath);
  const verse = verseFor(new Date(), lang);
  const isAdmin = status === 'admin';
  const loggedIn = status === 'admin' || status === 'family';
  const focused = useIsFocused();
  const waiting = useNewRequestCount(isAdmin);
  const latest = useAnnouncements()?.[0];
  const wide = useWide();
  const now = useNow();
  const next = nextService(config?.schedule, events, now);

  const openProfile = () => {
    if (isAdmin) navigation.navigate('Admin');
    else if (status === 'family' && code) navigation.navigate('Profile', { code });
    else navigation.navigate('Login');
  };

  const header = (
    <GlowCard radius={0} strength={0.28} style={{ paddingTop: insets.top + 10, paddingHorizontal: 16, paddingBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={s.avatarRing}>
          <TapImage source={IMG.antonyIcon} fullSource={IMG.antony} downloadable caption={t.antonyFull} style={{ width: 40, height: 40, borderRadius: 20 }} contentFit="cover" contentPosition="top" />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text numberOfLines={1} style={[{ fontSize: 11.5, color: C.goldLight, flex: 1 }, sans(lang, 600)]}>{t.welcome}</Text>
            <Pressable onPress={() => navigation.navigate('Announcements')} accessibilityRole="button" accessibilityLabel={t.news.title} style={s.profileBtn}>
              <Icon name="megaphone" size={20} color={C.onDark} />
              {!!latest && <View style={s.dot} />}
            </Pressable>
            <Pressable onPress={openProfile} accessibilityRole="button" accessibilityLabel={t.p.profile} style={s.profileBtn}>
              {isAdmin
                ? <Image source={priestUrl ? { uri: priestUrl } : IMG.priest} style={{ width: 34, height: 34, borderRadius: 17 }} contentFit="cover" />
                : <Icon name="person" size={21} color={C.onDark} />}
              {loggedIn && <View style={s.dot} />}
            </Pressable>
          </View>
          <Text style={[{ fontSize: lang === 'ta' ? 16.5 : 18, lineHeight: 23, color: C.onDark, marginTop: 2 }, serif(lang)]}>{t.appName}</Text>
        </View>
      </View>
    </GlowCard>
  );

  const verseCard = (
    <Pressable onPress={() => navigation.navigate('Today')} style={[s.card, s.verse, wide && s.flush]}>
      <Text style={[{ fontSize: 40, lineHeight: 44, color: C.gold }, latin(700)]}>“</Text>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[{ fontSize: 11.5, color: C.accent, letterSpacing: 0.4 }, sans(lang, 800)]}>{t.verseOfDay}</Text>
        <Text style={[{ fontSize: wide ? 17 : 15, lineHeight: wide ? 26 : 23, color: C.text, marginTop: 4 }, serif(lang, 600)]}>{verse.text}</Text>
        <Text style={[{ fontSize: 12, color: C.muted, marginTop: 4 }, sans(lang, 700)]}>{verse.ref}</Text>
      </View>
    </Pressable>
  );

  const nextCard = !!next && (() => {
    const at = next.at;
    const days = Math.round((new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
    const day = days === 0 ? t.nextToday : days === 1 ? t.nextTomorrow : `${t.days[at.getDay()]}, ${at.getDate()} ${t.months[at.getMonth()]}`;
    const time = fmtTime(`${at.getHours()}:${at.getMinutes()}`, lang);
    return (
      <Pressable onPress={() => navigation.navigate('Today')} accessibilityRole="button" style={[s.card, s.next, wide && s.flush]}>
        <View style={s.nextIcon}><Icon name="mass" size={22} color={C.goldLight} /></View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={[{ fontSize: 11.5, color: C.accent, letterSpacing: 0.3 }, sans(lang, 800)]}>{t.nextMass}</Text>
            {next.special && <Text style={[s.special, sans(lang, 800)]}>{t.special}</Text>}
          </View>
          <Text numberOfLines={2} style={[{ fontSize: 15, lineHeight: 21, color: C.text, marginTop: 2 }, sans(lang, 700)]}>{pick(next.title, lang)}</Text>
          <Text style={[{ fontSize: 13, color: C.textMid, marginTop: 2 }, sans(lang, 600)]}>{`${day} · ${time}`}</Text>
        </View>
      </Pressable>
    );
  })();

  const news = !!latest && (
    <Pressable onPress={() => navigation.navigate('Announcements')} accessibilityRole="button" style={[s.card, s.news, wide && s.flush]}>
      <Text style={[{ fontSize: 11.5, color: C.accent }, sans(lang, 800)]}>{t.news.title} · {fmtDate(latest.at, t)}</Text>
      <Text numberOfLines={2} style={[{ fontSize: 15, lineHeight: 22, color: C.text, marginTop: 3 }, sans(lang, 700)]}>{pick(latest.title, lang)}</Text>
    </Pressable>
  );

  const adminCard = isAdmin && (
    <Pressable onPress={() => navigation.navigate('Admin')} accessibilityRole="button" style={({ pressed }) => [s.admin, wide && s.flush, pressed && { opacity: 0.9 }]}>
      <Image source={priestUrl ? { uri: priestUrl } : IMG.priest} style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: C.goldLight }} contentFit="cover" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[{ fontSize: 17, lineHeight: 24, color: C.onDark }, serif(lang)]}>{t.p.adminPanel}</Text>
        <Text style={[{ fontSize: 12.5, lineHeight: 18, color: waiting ? C.goldLight : C.onDarkMuted }, sans(lang, waiting ? 700 : 400)]}>
          {waiting ? fill(t.a.hub.waiting, { n: waiting }) : t.p.adminSub}
        </Text>
      </View>
      <Icon name="chevron" size={20} color={C.goldLight} />
    </Pressable>
  );

  const quick = (
    <View style={[s.quickRow, wide && { paddingHorizontal: 0 }]}>
      {[
        { glyph: '✝\uFE0E', // FE0E: iOS would draw a colour emoji
          label: t.quick.today, go: () => navigation.navigate('Today') },
        { glyph: 'அ', label: t.quick.novena, go: () => navigation.navigate('Prayer', { group: 'antony' }) },
        { glyph: '₹', label: t.quick.donate, go: () => (showDonation ? navigation.navigate('Contact') : Linking.openURL(DONATE_URL)) }
      ].map((q) => (
        <Pressable key={q.label} onPress={q.go} style={({ pressed }) => [s.card, s.quick, pressed && { transform: [{ scale: 0.96 }] }]}>
          <View style={s.quickIcon}><Text style={[{ fontSize: 19, color: C.accent }, q.glyph === 'அ' ? serif('ta') : latin(700)]}>{q.glyph}</Text></View>
          <Text style={[{ fontSize: 12.5, lineHeight: 17, color: C.text, textAlign: 'center' }, sans(lang, 700)]}>{q.label}</Text>
        </Pressable>
      ))}
    </View>
  );

  // Built from the schedule, so it changes as soon as the parish office edits the timings.
  const timings = timingRows(config?.schedule, t, lang);
  const massTimes = timings.length > 0 && (
    <View style={wide ? { paddingTop: 28 } : { paddingHorizontal: 16, paddingTop: 18 }}>
      <SectionTitle>{t.massTimes}</SectionTitle>
      <Card style={{ overflow: 'hidden' }}>
        {timings.map((m, i) => (
          <View key={i} style={[s.row, i > 0 && s.rowBorder]}>
            <Text style={[{ fontSize: 14, color: C.text }, sans(lang, 700)]}>{m.label}</Text>
            <Text style={[{ fontSize: 13, color: C.textMid, textAlign: 'right', flexShrink: 1 }, sans(lang)]}>{m.times}</Text>
          </View>
        ))}
      </Card>
    </View>
  );

  const upcoming = (
    <View style={wide ? { paddingTop: 28 } : { paddingHorizontal: 16, paddingTop: 22 }}>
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
  );

  if (wide) {
    // Laptop: welcome band, then the slider beside the verse and quick actions, then two columns.
    return (
      <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 48 }}>
        <GlowCard radius={0} strength={0.28} style={{ paddingTop: 34, paddingBottom: 120 }}>
          <Page>
            <Text style={[{ fontSize: 14, color: C.goldLight }, sans(lang, 700)]}>{t.welcome}</Text>
            <Text style={[{ fontSize: 34, lineHeight: 44, color: C.onDark, marginTop: 2 }, serif(lang)]}>{t.appName}</Text>
            <Text style={[{ fontSize: 14, color: C.onDarkSoft, marginTop: 4 }, sans(lang)]}>{t.est}</Text>
          </Page>
        </GlowCard>
        <Page style={{ marginTop: -96 }}>
          <Columns>
            <Col flex={1.55}><Carousel slides={slides} height={380} flush /></Col>
            <Col>
              <View style={{ gap: 14 }}>
                {verseCard}
                {quick}
                {nextCard}
                {news}
                {adminCard}
              </View>
            </Col>
          </Columns>
          <Columns>
            <Col>{massTimes}</Col>
            <Col>{upcoming}</Col>
          </Columns>
        </Page>
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {focused && <StatusBar style="light" />}
      {header}
      <ScrollView contentContainerStyle={{ paddingTop: 14, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        <Carousel slides={slides} />
        {verseCard}
        {news}
        {adminCard}
        {quick}
        {nextCard}
        {massTimes}
        {upcoming}
      </ScrollView>
    </View>
  );
}

function EventImage({ path, caption }: { path: string; caption: string }) {
  const url = useStorageUrl(path);
  if (!url) return null;
  return <TapImage source={{ uri: url }} downloadable caption={caption} style={{ width: 54, height: 54, borderRadius: 12 }} contentFit="cover" />;
}

function SlideImage({ slide, index, width, height }: { slide: Slide; index: number; width: number; height: number }) {
  const { lang } = useSettings();
  const url = useStorageUrl(slide.imagePath);
  return (
    <TapImage
      source={url ? { uri: url } : IMG.slides[index % IMG.slides.length]}
      caption={pick(slide.title, lang)}
      downloadable
      containerStyle={{ width, height }}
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

function Carousel({ slides, height = 220, flush = false }: { slides: Slide[]; height?: number; flush?: boolean }) {
  const { width: screenW } = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  const width = measured || screenW - 32;   // the real width once laid out (laptop column, web frame)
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

  const box = [s.carousel, flush ? { marginTop: 0 } : { marginTop: 0, marginHorizontal: 16 }];
  if (!count) return <View style={[box, { height }]} />;

  return (
    <View style={box} onLayout={(e) => setMeasured(Math.round(e.nativeEvent.layout.width))}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onEnd}>
        {slides.map((sl, i) => <SlideImage key={sl.id} slide={sl} index={i} width={width} height={height} />)}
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
  avatarRing: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.bg, padding: 3, borderWidth: 2, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  profileBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.goldLineMid, backgroundColor: C.tintLight, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 2, right: 2, width: 11, height: 11, borderRadius: 6, backgroundColor: C.goldLight, borderWidth: 2, borderColor: C.accent },
  carousel: { marginTop: -56, borderRadius: 22, overflow: 'hidden', backgroundColor: C.imagePlaceholder, elevation: 6, shadowColor: C.deep, shadowOpacity: 0.25, shadowRadius: 15, shadowOffset: { width: 0, height: 14 } },
  dots: { position: 'absolute', bottom: 12, left: 18, flexDirection: 'row', gap: 6 },
  card: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border },
  flush: { marginHorizontal: 0, marginTop: 0 },
  next: { marginHorizontal: 16, marginTop: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  nextIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  special: { fontSize: 10.5, color: C.onDark, backgroundColor: C.gold, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 1, overflow: 'hidden' },
  news: { marginHorizontal: 16, marginTop: 12, paddingHorizontal: 18, paddingVertical: 14, backgroundColor: C.soft },
  verse: { marginHorizontal: 16, marginTop: 16, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 16, flexDirection: 'row', gap: 14 },
  admin: { marginHorizontal: 16, marginTop: 14, borderRadius: 20, backgroundColor: C.dark, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  quickRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 14 },
  quick: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 14, paddingHorizontal: 6, minHeight: 96 },
  quickIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 13 },
  rowBorder: { borderTopWidth: 1, borderTopColor: C.divider },
  event: { flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12 },
  eventDate: { width: 54, borderRadius: 14, backgroundColor: C.accent, paddingVertical: 7, alignItems: 'center' }
});
