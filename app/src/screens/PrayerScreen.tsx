import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowCard } from '../components/GlowCard';
import { Icon } from '../components/Icon';
import { TapImage } from '../components/TapImage';
import { RoundButton } from '../components/ui';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useAuth } from '../firebase/AuthProvider';
import { prayersIn, prayerText, preview, type PrayerGroup } from '../content/prayers';
import { IMG } from '../images';
import { Page, useWide } from '../web/layout';
import type { TabScreenProps } from '../navigation/types';

export default function PrayerScreen({ navigation, route }: TabScreenProps<'Prayer'>) {
  const { t, lang, plang } = useSettings();
  const { status } = useAuth();
  const insets = useSafeAreaInsets();
  const [group, setGroup] = useState<PrayerGroup>('catholic');

  // "Novena" shortcut on Home opens the St. Antony list.
  useEffect(() => {
    if (route.params?.group) {
      setGroup(route.params.group);
      navigation.setParams({ group: undefined });
    }
  }, [route.params?.group]);

  const list = prayersIn(group);
  const wide = useWide();
  const gutter = wide ? 0 : 16;

  // Phones: the title and tabs stay at the top while the list scrolls.
  const head = (
      <View style={[{ paddingTop: wide ? 32 : insets.top + 10, paddingHorizontal: wide ? 0 : 20, paddingBottom: 12 }, !wide && { backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.divider }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: wide ? 28 : 24, lineHeight: wide ? 36 : 31, color: C.text }, serif(lang)]}>{t.prayers}</Text>
            <Text style={[{ fontSize: 13, color: C.muted, marginTop: 4 }, sans(lang)]}>{t.prayersSub}</Text>
          </View>
          {/* Songs: here for now; the user will decide the final place. */}
          <RoundButton label={t.songs} onPress={() => navigation.navigate('Songs')}>
            <Icon name="music" size={21} color={C.accent} />
          </RoundButton>
        </View>
        <View style={[s.segment, wide && { maxWidth: 520 }]}>
          {([['catholic', t.catholic], ['antony', t.antony]] as const).map(([k, label]) => {
            const on = group === k;
            return (
              <Pressable
                key={k}
                onPress={() => setGroup(k)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[s.segBtn, on && s.segOn]}
              >
                <Text style={[{ fontSize: 13, color: on ? C.text : C.muted, textAlign: 'center' }, sans(lang, 700)]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
    {!wide && head}
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: wide ? 0 : 12, paddingBottom: wide ? 48 : 24 }}>
      <Page>
      {wide && head}

      {/* Book a Mass: families only, so not on the laptop website (parish office sign-in only). */}
      {status !== 'admin' && !wide && (
        <Pressable
          onPress={() => (status === 'family' ? navigation.navigate('Requests') : navigation.navigate('Login', { next: 'Requests' }))}
          accessibilityRole="button"
          style={({ pressed }) => [s.item, s.book, { marginHorizontal: gutter }, wide && { maxWidth: 520 }, pressed && { transform: [{ scale: 0.98 }] }]}
        >
          <View style={[s.num, { backgroundColor: C.card }]}><Icon name="mass" size={20} color={C.accent} /></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 15, color: C.text }, sans(lang, 700)]}>{t.r.short}</Text>
            <Text numberOfLines={1} style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{t.r.shortSub}</Text>
          </View>
          <Text style={{ color: C.faint, fontSize: 22 }}>›</Text>
        </Pressable>
      )}

      {group === 'antony' && (
        <GlowCard style={{ marginHorizontal: gutter, marginTop: 4, marginBottom: 12, padding: 16, flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <View style={{ width: 66, height: 84, borderRadius: 14, overflow: 'hidden', borderWidth: 2, borderColor: C.gold, backgroundColor: C.card }}>
            <TapImage source={IMG.antony} downloadable caption={t.antonyFull} style={{ width: '100%', height: '100%' }} contentFit="cover" contentPosition="top" />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 17, lineHeight: 23, color: C.onDark }, serif(lang)]}>{t.antonyFull}</Text>
            <Text style={[{ fontSize: 12.5, lineHeight: 19, color: C.goldText, marginTop: 4 }, sans(lang)]}>{t.antonyBlurb}</Text>
          </View>
        </GlowCard>
      )}

      <View style={[{ paddingHorizontal: gutter, paddingTop: 4, gap: 10 }, wide && { flexDirection: 'row', flexWrap: 'wrap', gap: 14 }]}>
        {list.map((p, i) => {
          const [title, paras] = prayerText(p, plang);
          return (
          <Pressable
            key={p.id}
            onPress={() => navigation.navigate('Reader', { id: p.id })}
            style={({ pressed }) => [s.item, wide && { width: '48.8%' }, pressed && { transform: [{ scale: 0.98 }] }]}
          >
            <View style={s.num}><Text style={[{ fontSize: 16, color: C.accent }, latin(700)]}>{i + 1}</Text></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[{ fontSize: 15, color: C.text }, sans(p.en ? plang : 'ta', 700)]}>{title}</Text>
              <Text numberOfLines={1} style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(p.en ? plang : 'ta')]}>{preview(paras)}</Text>
            </View>
            <Text style={{ color: C.faint, fontSize: 22 }}>›</Text>
          </Pressable>
          );
        })}
      </View>
      </Page>
    </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  segment: { marginTop: 16, flexDirection: 'row', backgroundColor: C.segment, borderRadius: 16, padding: 4, gap: 4 },
  segBtn: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segOn: { backgroundColor: C.card, elevation: 1, shadowColor: C.shadow, shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 14, minHeight: 68 },
  // Book a Mass: a warm tint so it stands apart from the prayer list.
  book: { marginHorizontal: 16, marginTop: 4, marginBottom: 12, backgroundColor: C.soft, borderColor: C.goldLine },
  num: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }
});
