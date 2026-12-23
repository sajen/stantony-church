import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, View, type LayoutChangeEvent } from 'react-native';
import { Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card } from '../components/ui';
import { Segments } from '../components/adminUi';
import { C, latin, sans, serif } from '../theme';
import { FONT_MAX, FONT_MIN, TEXT_DEFAULT, TEXT_MAX, TEXT_MIN, useSettings, type PrayerLang } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { STRINGS, type Lang } from '../i18n';
import { cancelDailyVerse, ensurePermission, scheduleDailyVerse } from '../utils/notifications';
import { READ_MAX, useWide } from '../web/layout';

export default function SettingsScreen() {
  const { t, lang, prayerLang, font, textDelta, notif, news, setLang, setPrayerLang, setFont, setTextDelta, setNotif, setNews } = useSettings();
  const step = textDelta - TEXT_DEFAULT; // shown relative to the default size
  const insets = useSafeAreaInsets();
  const wide = useWide();
  const toast = useToast();
  const [trackW, setTrackW] = useState(1);

  const chooseLang = (l: Lang) => { setLang(l); toast(STRINGS[l].langSet); };

  const toggleNotif = async (on: boolean) => {
    if (on) {
      const ok = await scheduleDailyVerse(lang, true);
      if (!ok) { toast(t.notifDenied); return; }
      setNotif(true);
      toast(t.notifOn);
    } else {
      await cancelDailyVerse();
      setNotif(false);
      toast(t.notifOff);
    }
  };

  const toggleNews = async (on: boolean) => {
    if (on && !(await ensurePermission(true))) { toast(t.notifDenied); return; }
    setNews(on);   // App.tsx joins or leaves the announcement topic
    toast(on ? t.notifOn : t.notifOff);
  };

  const pct = (font - FONT_MIN) / (FONT_MAX - FONT_MIN);

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Phones: the title stays at the top while the page scrolls. */}
      {!wide && (
        <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.divider }}>
          <Text style={[{ fontSize: 24, lineHeight: 31, color: C.text }, serif(lang)]}>{t.settings}</Text>
        </View>
      )}
      <ScrollView contentContainerStyle={[{ padding: 16, paddingTop: wide ? 32 : 14, gap: 14, paddingBottom: 30 }, wide && { width: '100%', maxWidth: READ_MAX, alignSelf: 'center' }]}>
        {wide && <Text style={[{ fontSize: 28, lineHeight: 36, color: C.text, paddingHorizontal: 4 }, serif(lang)]}>{t.settings}</Text>}
        <Card style={s.box}>
          <Text style={[s.h, sans(lang, 800)]}>{t.appLanguage}</Text>
          <Text style={[s.sub, sans(lang)]}>{t.appLanguageSub}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            {([['ta', 'தமிழ்', 'Tamil'], ['en', 'English', 'ஆங்கிலம்']] as const).map(([k, label, sub]) => {
              const on = lang === k;
              return (
                <Pressable key={k} onPress={() => chooseLang(k)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                  style={[s.langBtn, on ? { backgroundColor: C.accent, borderColor: C.accent } : null]}>
                  <Text style={[{ fontSize: 16, color: on ? C.onDark : C.text }, sans(k, 700)]}>{label}</Text>
                  <Text style={[{ fontSize: 11, color: on ? C.onDark : C.text, opacity: 0.75 }, sans(k === 'ta' ? 'en' : 'ta', 600)]}>{sub}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <Card style={s.box}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[s.h, sans(lang, 800)]}>{t.appTextSize}</Text>
            <Text style={[{ fontSize: 12.5, color: C.muted }, latin(700)]}>{step === 0 ? t.textStd : step > 0 ? `+${step}` : `−${-step}`}</Text>
          </View>
          <Text style={[s.sub, sans(lang)]}>{t.appTextSizeSub}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <Pressable onPress={() => setTextDelta(textDelta - 1)} disabled={textDelta <= TEXT_MIN} style={[s.sizeBtn, textDelta <= TEXT_MIN && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel="Smaller text">
              <Text fixed style={[{ fontSize: 13, color: C.accent }, latin(700)]}>A−</Text>
            </Pressable>
            <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
              {Array.from({ length: TEXT_MAX - TEXT_MIN + 1 }, (_, i) => (
                <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i <= textDelta - TEXT_MIN ? C.accent : C.soft }} />
              ))}
            </View>
            <Pressable onPress={() => setTextDelta(textDelta + 1)} disabled={textDelta >= TEXT_MAX} style={[s.sizeBtn, textDelta >= TEXT_MAX && { opacity: 0.4 }]} accessibilityRole="button" accessibilityLabel="Larger text">
              <Text fixed style={[{ fontSize: 18, color: C.accent }, latin(700)]}>A+</Text>
            </Pressable>
          </View>
          {step !== 0 && (
            <Pressable onPress={() => setTextDelta(TEXT_DEFAULT)} accessibilityRole="button" hitSlop={8} style={{ alignSelf: 'center', marginTop: 8, paddingVertical: 4 }}>
              <Text style={[{ fontSize: 13, color: C.accent }, sans(lang, 800)]}>{t.textReset}</Text>
            </Pressable>
          )}
        </Card>

        <Card style={s.box}>
          <Text style={[s.h, sans(lang, 800)]}>{t.prayerLanguage}</Text>
          <Text style={[s.sub, { marginBottom: 12 }, sans(lang)]}>{t.prayerLanguageSub}</Text>
          <Segments<PrayerLang>
            options={[['app', t.sameAsApp], ['ta', 'தமிழ்'], ['en', 'English']]}
            value={prayerLang}
            onChange={setPrayerLang}
          />
        </Card>

        <Card style={s.box}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[s.h, sans(lang, 800)]}>{t.textSize}</Text>
            <Text style={[{ fontSize: 12.5, color: C.muted }, latin(700)]}>{font}px</Text>
          </View>
          <View style={s.sample}>
            <Text fixed style={[{ fontSize: font, lineHeight: font * 1.6, color: C.text }, serif(lang, 600)]}>{t.sample}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable onPress={() => setFont(font - 1)} style={s.sizeBtn} accessibilityLabel="Smaller text">
              <Text style={[{ fontSize: 13, color: C.accent }, latin(700)]}>A−</Text>
            </Pressable>
            <Pressable
              style={{ flex: 1, height: 44, justifyContent: 'center' }}
              onLayout={(e: LayoutChangeEvent) => setTrackW(e.nativeEvent.layout.width)}
              onPress={(e) => setFont(FONT_MIN + (e.nativeEvent.locationX / trackW) * (FONT_MAX - FONT_MIN))}
              accessibilityRole="adjustable"
              accessibilityValue={{ min: FONT_MIN, max: FONT_MAX, now: font }}
            >
              <View style={{ height: 4, borderRadius: 2, backgroundColor: C.soft }}>
                <View style={{ width: `${pct * 100}%`, height: 4, borderRadius: 2, backgroundColor: C.accent }} />
              </View>
              <View style={[s.knob, { left: `${pct * 100}%` }]} />
            </Pressable>
            <Pressable onPress={() => setFont(font + 1)} style={s.sizeBtn} accessibilityLabel="Larger text">
              <Text style={[{ fontSize: 18, color: C.accent }, latin(700)]}>A+</Text>
            </Pressable>
          </View>
        </Card>

        {/* Notifications are phone-only; the website has no switches for them. */}
        {Platform.OS !== 'web' && (<>
        <Card style={[s.box, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[s.h, { lineHeight: 20 }, sans(lang, 800)]}>{t.notif}</Text>
            <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{t.notifTime}</Text>
          </View>
          <Switch
            value={notif}
            onValueChange={toggleNotif}
            trackColor={{ false: C.track, true: C.accent }}
            thumbColor={C.card}
            ios_backgroundColor={C.track}
          />
        </Card>

        <Card style={[s.box, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[s.h, { lineHeight: 20 }, sans(lang, 800)]}>{t.news.setting}</Text>
            <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{t.news.settingSub}</Text>
          </View>
          <Switch
            value={news}
            onValueChange={toggleNews}
            trackColor={{ false: C.track, true: C.accent }}
            thumbColor={C.card}
            ios_backgroundColor={C.track}
          />
        </Card>
        </>)}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  box: { borderRadius: 20, padding: 16 },
  h: { fontSize: 14.5, color: C.text },
  sub: { fontSize: 12.5, lineHeight: 18, color: C.muted, marginTop: 2 },
  langBtn: { flex: 1, minHeight: 56, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', gap: 1 },
  sample: { marginVertical: 12, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: C.bg, borderRadius: 12 },
  sizeBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' },
  knob: { position: 'absolute', width: 22, height: 22, borderRadius: 11, marginLeft: -11, backgroundColor: C.accent, borderWidth: 3, borderColor: C.card, elevation: 2, shadowColor: C.shadow, shadowOpacity: 0.2, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } }
});
