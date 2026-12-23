import React, { useEffect, useState } from 'react';
import { sheetFrame } from '../web/layout';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RoundButton, TopBar } from '../components/ui';
import { Icon, PauseIcon, PlayIcon } from '../components/Icon';
import { Segments } from '../components/adminUi';
import { C, latin, sans, serif } from '../theme';
import { FONT_MAX, FONT_MIN, useSettings } from '../state/SettingsProvider';
import { prayerById, prayerText } from '../content/prayers';
import { stopSpeaking, toggleSpeak, useSpeaking } from '../utils/speech';
import type { Lang } from '../i18n';
import type { RootScreenProps } from '../navigation/types';

export default function ReaderScreen({ route }: RootScreenProps<'Reader'>) {
  const { t, lang: appLang, plang, font, setFont } = useSettings();
  const insets = useSafeAreaInsets();
  const speaking = useSpeaking();
  const p = prayerById(route.params.id);
  // Opens in the prayer language; the ⚙ sheet can switch it for this prayer only.
  const [lang, setLang] = useState<Lang>(plang);
  const [sheet, setSheet] = useState(false);

  useEffect(() => () => stopSpeaking(), []);
  if (!p) return null;

  const tl: Lang = p.en ? lang : 'ta';   // songs: Tamil only
  const [title, paras] = prayerText(p, tl);
  const id = `prayer:${p.id}:${tl}`;
  const on = speaking === id;
  const song = p.group === 'songs';
  const label = p.group === 'catholic' ? t.groupCatholic : song ? t.groupSongs : t.groupAntony;
  const chooseLang = (l: Lang) => { if (on) stopSpeaking(); setLang(l); };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar
        right={
          <RoundButton label={t.prayerOptions} onPress={() => setSheet(true)}>
            <Icon name="gear" size={21} color={C.accent} />
          </RoundButton>
        }
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 24, paddingBottom: 40 + insets.bottom }}>
        <Text style={[{ fontSize: 12, color: C.accent }, sans(appLang, 800)]}>{label}</Text>
        <Text style={[{ fontSize: 26, lineHeight: 36, color: C.text, marginTop: 4 }, serif(tl)]}>{title}</Text>

        <Pressable
          onPress={() => toggleSpeak(id, [title, ...paras.map((x) => x.replace(/^# /, ''))].join('\n'), tl)}
          style={[s.listen, { backgroundColor: on ? C.accent : C.soft }]}
          accessibilityRole="button"
        >
          <View style={[s.listenDot, { backgroundColor: on ? C.goldLight : C.accent }]}>
            {on ? <PauseIcon color={C.deep} /> : <PlayIcon color={C.onDark} />}
          </View>
          <Text style={[{ fontSize: 13.5, color: on ? C.onDark : C.accent }, sans(appLang, 800)]}>{on ? t.playing : t.listen}</Text>
        </Pressable>

        <View style={{ width: 40, height: 2, backgroundColor: C.gold, marginVertical: 20 }} />
        <View style={{ gap: song ? 22 : 14 }}>
          {paras.map((para, i) =>
            para.startsWith('# ') ? (
              <Text fixed key={i} style={[{ fontSize: font + 2, lineHeight: (font + 2) * 1.5, color: C.accent, marginTop: 10, textAlign: 'center' }, serif(tl)]}>{para.slice(2)}</Text>
            ) : (
              <Text fixed key={i} selectable style={[{ fontSize: font, lineHeight: font * 1.75, color: C.text }, serif(tl, 600)]}>{para}</Text>
            )
          )}
        </View>
      </ScrollView>

      <Modal visible={sheet} transparent animationType="slide" onRequestClose={() => setSheet(false)} statusBarTranslucent navigationBarTranslucent>
        <Pressable style={{ flex: 1, backgroundColor: C.backdrop, justifyContent: 'flex-end' }} onPress={() => setSheet(false)} accessibilityLabel={t.close}>
          <Pressable onPress={() => {}} style={[s.sheet, { paddingBottom: insets.bottom + 18 }]}>
            <View style={s.handle} />
            <Text style={[{ fontSize: 18, color: C.accent, marginBottom: 14 }, serif(appLang)]}>{t.prayerOptions}</Text>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[s.h, sans(appLang, 800)]}>{t.textSize}</Text>
              <Text style={[{ fontSize: 12.5, color: C.muted }, latin(700)]}>{font}px</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <Pressable onPress={() => setFont(font - 1)} disabled={font <= FONT_MIN} style={[s.sizeBtn, font <= FONT_MIN && { opacity: 0.4 }]} accessibilityLabel="Smaller text">
                <Text style={[{ fontSize: 14, color: C.accent }, latin(700)]}>A−</Text>
              </Pressable>
              <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: C.soft }}>
                <View style={{ width: `${((font - FONT_MIN) / (FONT_MAX - FONT_MIN)) * 100}%`, height: 4, borderRadius: 2, backgroundColor: C.accent }} />
              </View>
              <Pressable onPress={() => setFont(font + 1)} disabled={font >= FONT_MAX} style={[s.sizeBtn, font >= FONT_MAX && { opacity: 0.4 }]} accessibilityLabel="Larger text">
                <Text style={[{ fontSize: 19, color: C.accent }, latin(700)]}>A+</Text>
              </Pressable>
            </View>

            <Text style={[s.h, { marginTop: 22, marginBottom: 10 }, sans(appLang, 800)]}>{t.thisPrayer}</Text>
            {p.en ? (
              <Segments<Lang> options={[['ta', 'தமிழ்'], ['en', 'English']]} value={lang} onChange={chooseLang} />
            ) : (
              <Text style={[{ fontSize: 13, color: C.muted }, sans(appLang)]}>{t.tamilOnly}</Text>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  h: { fontSize: 14.5, color: C.text },
  sizeBtn: { width: 48, height: 44, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  listen: { marginTop: 14, alignSelf: 'flex-start', height: 48, borderRadius: 999, paddingLeft: 8, paddingRight: 20, flexDirection: 'row', alignItems: 'center', gap: 10 },
  listenDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  sheet: { ...sheetFrame, backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 10, paddingHorizontal: 20 },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.track, marginBottom: 14 }
});
