import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TopBar } from '../components/ui';
import { PauseIcon, PlayIcon } from '../components/Icon';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { prayerById } from '../content/prayers';
import { stopSpeaking, toggleSpeak, useSpeaking } from '../utils/speech';
import type { RootScreenProps } from '../navigation/types';

export default function ReaderScreen({ route }: RootScreenProps<'Reader'>) {
  const { t, lang, font, setFont } = useSettings();
  const speaking = useSpeaking();
  const p = prayerById(route.params.id);

  useEffect(() => () => stopSpeaking(), []);
  if (!p) return null;

  const [title, paras] = p[lang];
  const id = `prayer:${p.id}:${lang}`;
  const on = speaking === id;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar
        right={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setFont(font - 1)} style={s.sizeBtn} accessibilityLabel="Smaller text">
              <Text style={[{ fontSize: 13, color: C.text }, latin(700)]}>A−</Text>
            </Pressable>
            <Pressable onPress={() => setFont(font + 1)} style={s.sizeBtn} accessibilityLabel="Larger text">
              <Text style={[{ fontSize: 18, color: C.text }, latin(700)]}>A+</Text>
            </Pressable>
          </View>
        }
      />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 24, paddingBottom: 40 }}>
        <Text style={[{ fontSize: 12, color: C.accent }, sans(lang, 800)]}>{p.group === 'catholic' ? t.groupCatholic : t.groupAntony}</Text>
        <Text style={[{ fontSize: 26, lineHeight: 34, color: C.text, marginTop: 4 }, serif(lang)]}>{title}</Text>

        <Pressable
          onPress={() => toggleSpeak(id, [title, ...paras].join('\n'), lang)}
          style={[s.listen, { backgroundColor: on ? C.accent : C.soft }]}
          accessibilityRole="button"
        >
          <View style={[s.listenDot, { backgroundColor: on ? C.goldLight : C.accent }]}>
            {on ? <PauseIcon color={C.deep} /> : <PlayIcon color={C.onDark} />}
          </View>
          <Text style={[{ fontSize: 13.5, color: on ? C.onDark : C.accent }, sans(lang, 800)]}>{on ? t.playing : t.listen}</Text>
        </Pressable>

        <View style={{ width: 40, height: 2, backgroundColor: C.gold, marginVertical: 20 }} />
        <View style={{ gap: 14 }}>
          {paras.map((para, i) => (
            <Text key={i} selectable style={[{ fontSize: font, lineHeight: font * 1.75, color: C.text }, serif(lang, 600)]}>{para}</Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  sizeBtn: { height: 44, minWidth: 46, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  listen: { marginTop: 14, alignSelf: 'flex-start', height: 48, borderRadius: 999, paddingLeft: 8, paddingRight: 20, flexDirection: 'row', alignItems: 'center', gap: 10 },
  listenDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' }
});
