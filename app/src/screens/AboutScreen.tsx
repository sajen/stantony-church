import { useSafeAreaInsets } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Card, SectionTitle } from '../components/ui';
import { TapImage } from '../components/TapImage';
import { C, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { useStorageUrl } from '../firebase/useStorageUrl';
import { fill, pick } from '../i18n';
import { IMG } from '../images';
import { Col, Columns, Page, useWide } from '../web/layout';
import type { TabScreenProps } from '../navigation/types';

export default function AboutScreen(_: TabScreenProps<'About'>) {
  const { t, lang } = useSettings();
  const [more, setMore] = useState(false);
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const g = wide ? 0 : 16;
  const { config, activities } = useChurchData();
  const priest = config?.priest;
  const priestUrl = useStorageUrl(priest?.photoPath);
  const priestName = pick(priest?.name, lang);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
    {/* Phones: the title stays at the top while the page scrolls. */}
    {!wide && (
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.divider }}>
        <Text style={[{ fontSize: 24, lineHeight: 31, color: C.text }, serif(lang)]}>{t.tabs.about}</Text>
      </View>
    )}
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: wide ? 48 : 24 }}>
      <View style={{ height: wide ? 380 : 250 }}>
        <TapImage source={IMG.altar} downloadable containerStyle={StyleSheet.absoluteFill} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: '45%' }}>
          <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 1 1">
            <Defs>
              <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={C.scrim} stopOpacity="0.35" />
                <Stop offset="0.4" stopColor={C.scrim} stopOpacity="0" />
                <Stop offset="1" stopColor={C.bg} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="1" height="1" fill="url(#fade)" />
          </Svg>
        </TapImage>
      </View>

      <Page>
      <Columns gap={40}>
      <Col flex={1.5}>
      <View style={{ paddingHorizontal: wide ? 0 : 20, marginTop: wide ? 28 : -30 }}>
        <Text style={[{ fontSize: 12, color: C.accent }, sans(lang, 800)]}>{t.est}</Text>
        <Text style={[{ fontSize: 26, lineHeight: 33, color: C.text, marginTop: 2 }, serif(lang)]}>{t.history}</Text>
        {(more ? t.historyText : t.historyText.slice(0, 1)).map((para, i) => (
          <Text key={i} numberOfLines={more ? undefined : wide ? 7 : 4} style={[{ fontSize: 14, lineHeight: 24, color: C.textSoft, marginTop: 8 }, sans(lang)]}>{para}</Text>
        ))}
        <Pressable onPress={() => setMore(!more)} accessibilityRole="button" hitSlop={8} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}>
          <Text style={[{ fontSize: 13.5, color: C.accent }, sans(lang, 800)]}>{more ? t.readLess : t.readMore}</Text>
        </Pressable>
      </View>

      </Col>
      <Col>
      {!!priestName && (
        <Card style={{ marginHorizontal: g, marginTop: wide ? 28 : 20, borderRadius: 22, padding: 16, flexDirection: 'row', gap: 16, alignItems: 'center' }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, borderWidth: 2, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
            <TapImage source={priestUrl ? { uri: priestUrl } : IMG.priest} caption={priestName} style={{ width: 78, height: 78, borderRadius: 39 }} contentFit="cover" />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 12, color: C.muted }, sans(lang, 800)]}>{t.priest}</Text>
            <Text style={[{ fontSize: 18, lineHeight: 24, color: C.text, marginTop: 2 }, serif(lang)]}>{priestName}</Text>
            {!!priest?.since && <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{fill(t.since, { year: priest.since })}</Text>}
          </View>
        </Card>
      )}

      {activities.length > 0 && (
        <View style={{ paddingHorizontal: g, paddingTop: 22 }}>
          <SectionTitle>{t.activities}</SectionTitle>
          <View style={{ gap: 8 }}>
            {activities.map((a) => (
              <Card key={a.id} style={{ borderRadius: 16, paddingHorizontal: 16, paddingVertical: 13, flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                <View style={{ width: 8, height: 8, backgroundColor: C.gold, transform: [{ rotate: '45deg' }], marginTop: 8 }} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[{ fontSize: 14.5, color: C.text }, sans(lang, 700)]}>{pick(a.title, lang)}</Text>
                  <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{pick(a.detail, lang)}</Text>
                </View>
              </Card>
            ))}
          </View>
        </View>
      )}
      </Col>
      </Columns>
      </Page>
    </ScrollView>
    </View>
  );
}
