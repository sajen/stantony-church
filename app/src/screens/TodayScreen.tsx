import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { GlowCard } from '../components/GlowCard';
import { Icon, PauseIcon, PlayIcon } from '../components/Icon';
import { Card, SectionTitle, TopBar } from '../components/ui';
import { ShareVerseModal } from '../components/ShareVerseModal';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { fill, pick } from '../i18n';
import { verseFor } from '../content/verses';
import { fmtTime, nextWeekday, scheduleFor } from '../utils/dates';
import { stopSpeaking, toggleSpeak, useSpeaking } from '../utils/speech';

export default function TodayScreen() {
  const { t, lang, font } = useSettings();
  const { config } = useChurchData();
  const insets = useSafeAreaInsets();
  const speaking = useSpeaking();
  const focused = useIsFocused();
  const [share, setShare] = useState(false);

  React.useEffect(() => { if (!focused) stopSpeaking(); }, [focused]);

  const now = new Date();
  const dow = now.getDay();
  const verse = verseFor(now, lang);
  const novena = config?.novena ?? { day: 2, time: '17:30' };
  const next = nextWeekday(now, novena.day);
  const novenaLine = dow === novena.day ? t.novenaToday : fill(t.nextNovena, { date: `${t.days[novena.day]}, ${next.getDate()} ${t.months[next.getMonth()]}` });
  const schedule = scheduleFor(config?.schedule, dow);
  const audioId = `today:${lang}`;
  const on = speaking === audioId;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar border={false} />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
        <View style={{ paddingTop: 4, paddingHorizontal: 20 }}>
          <Text style={[{ fontSize: 12.5, color: C.accent }, sans(lang, 800)]}>{`${t.days[dow]}, ${now.getDate()} ${t.months[now.getMonth()]}`}</Text>
          <Text style={[{ fontSize: 28, lineHeight: 36, color: C.text, marginTop: 4 }, serif(lang)]}>{t.todayTitle}</Text>
        </View>

        <GlowCard frame radius={24} strength={0.32} style={{ marginHorizontal: 16, marginTop: 16, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 18 }}>
          <Text style={[{ fontSize: 11.5, color: C.goldLight, letterSpacing: 0.4 }, sans(lang, 800)]}>{t.verseOfDay}</Text>
          <Text style={[{ fontSize: 19, lineHeight: 29, color: C.onDark, marginTop: 10 }, serif(lang, 600)]}>{verse.text}</Text>
          <Text style={[{ fontSize: 13, color: C.goldLight, marginTop: 10 }, sans(lang, 700)]}>— {verse.ref}</Text>
          <Pressable onPress={() => setShare(true)} style={s.shareBtn}>
            <Icon name="share" size={16} color={C.deep} />
            <Text style={[{ fontSize: 13, color: C.deep }, sans(lang, 800)]}>{t.share}</Text>
          </Pressable>
        </GlowCard>

        <Card style={{ marginHorizontal: 16, marginTop: 12, borderRadius: 22, padding: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <Text style={[{ fontSize: 17, lineHeight: 23, color: C.accent, flex: 1 }, serif(lang)]}>{t.morningOffering}</Text>
            <Pressable
              onPress={() => toggleSpeak(audioId, `${t.morningOffering}. ${t.morningText}`, lang)}
              style={[s.listen, { backgroundColor: on ? C.accent : C.soft }]}
            >
              {on ? <PauseIcon color={C.onDark} /> : <PlayIcon color={C.accent} />}
              <Text style={[{ fontSize: 12, color: on ? C.onDark : C.accent }, sans(lang, 800)]}>{on ? t.playing : t.listen}</Text>
            </Pressable>
          </View>
          <Text fixed style={[{ fontSize: font - 2, lineHeight: (font - 2) * 1.65, color: C.text, marginTop: 10 }, serif(lang, 600)]}>{t.morningText}</Text>
        </Card>

        <View style={s.novena}>
          <View style={s.cross}><Text style={[{ fontSize: 18, color: C.goldLight }, latin(700)]}>{'✝\uFE0E'}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 14.5, color: C.text }, sans(lang, 800)]}>{novenaLine}</Text>
            <Text style={[{ fontSize: 12.5, color: C.textMid, marginTop: 2 }, sans(lang)]}>{fill(t.novenaTime, { time: fmtTime(novena.time, lang) })}</Text>
          </View>
        </View>

        {schedule.length > 0 && (
          <View style={{ paddingHorizontal: 16, paddingTop: 22 }}>
            <SectionTitle>{t.todayAtChurch}</SectionTitle>
            <Card style={{ overflow: 'hidden' }}>
              {schedule.map((item, i) => (
                <View key={i} style={[s.row, i > 0 && { borderTopWidth: 1, borderTopColor: C.divider }]}>
                  <Text style={[{ fontSize: 13, color: C.accent, width: 92 }, sans(lang, 800)]}>{fmtTime(item.time, lang)}</Text>
                  <Text style={[{ fontSize: 14, color: C.text, flex: 1 }, sans(lang)]}>{pick(item.title, lang)}</Text>
                </View>
              ))}
            </Card>
          </View>
        )}
      </ScrollView>
      <ShareVerseModal visible={share} onClose={() => setShare(false)} verse={verse} />
    </View>
  );
}

const s = StyleSheet.create({
  shareBtn: { marginTop: 16, alignSelf: 'flex-start', backgroundColor: C.goldLight, borderRadius: 999, paddingHorizontal: 18, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
  listen: { height: 40, borderRadius: 999, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  novena: { marginHorizontal: 16, marginTop: 12, borderRadius: 20, backgroundColor: C.soft, paddingHorizontal: 18, paddingVertical: 16, flexDirection: 'row', gap: 14, alignItems: 'center' },
  cross: { width: 44, height: 44, borderRadius: 14, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 14, paddingHorizontal: 16, paddingVertical: 13, alignItems: 'center' }
});
