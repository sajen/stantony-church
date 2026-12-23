// Parish announcements: everyone reads them; admins write them, and each goes to every phone.
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/AppText';
import { TopBar } from '../components/ui';
import { Badge, Btn, Empty, hasText, Loading, LocalFields, TimeField, u } from '../components/adminUi';
import { DateField, ErrorBox } from '../components/formFields';
import { C, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { deleteAnnouncement, isLive, sendAnnouncement, useAnnouncements, type Announcement } from '../firebase/announcements';
import { dateToYmd, fmtDate, fmtTime, ymdToDate } from '../utils/dates';
import { track } from '../utils/analytics';
import { fill, pick, type Localized } from '../i18n';

export default function AnnouncementsScreen() {
  const { t, lang } = useSettings();
  const N = t.news;
  const toast = useToast();
  const { status, uid } = useAuth();
  const isAdmin = status === 'admin';
  const list = useAnnouncements(isAdmin);
  const [title, setTitle] = useState<Localized>({});
  const [body, setBody] = useState<Localized>({});
  // Shown until: one week from today, 9 PM, unless the admin changes it.
  const [untilDay, setUntilDay] = useState(() => dateToYmd(new Date(Date.now() + 7 * 86400000)));
  const [untilTime, setUntilTime] = useState('21:00');
  const [writing, setWriting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const send = () => {
    if (!hasText(title) || !hasText(body)) { setErr(N.errEmpty); return; }
    const until = ymdToDate(untilDay);
    if (until) { const [h, m] = (untilTime || '23:59').split(':').map(Number); until.setHours(h, m || 0, 0, 0); }
    if (!until || until <= new Date()) { setErr(N.errUntil); return; }
    Alert.alert(N.send, N.sendAsk, [
      { text: t.p.cancel, style: 'cancel' },
      { text: N.send, onPress: async () => {
        setBusy(true); setErr('');
        const trim = (l: Localized) => ({ en: (l.en || '').trim(), ta: (l.ta || '').trim() });
        try {
          await sendAnnouncement({ title: trim(title), body: trim(body), until }, uid!);
          track('admin_announcement');
          setTitle({}); setBody({}); setWriting(false);
          toast(N.sent);
        } catch (e) { console.warn('[announcements]', (e as Error)?.message); setErr(t.p.errSave); } finally { setBusy(false); }
      } }
    ]);
  };
  const remove = (a: Announcement) => Alert.alert(t.p.remove, N.removeAsk, [
    { text: t.p.cancel, style: 'cancel' },
    { text: t.p.remove, style: 'destructive', onPress: () => { deleteAnnouncement(a.id).catch(() => toast(t.p.errSave)); } }
  ]);

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar title={N.title} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {isAdmin && !writing && <Btn label={`+ ${N.add}`} onPress={() => setWriting(true)} />}
        {isAdmin && writing && (
          <View style={u.box}>
            {!!err && <ErrorBox>{err}</ErrorBox>}
            <LocalFields label={N.heading} value={title} onChange={setTitle} />
            <LocalFields label={N.message} value={body} onChange={setBody} long />
            <DateField label={N.until} value={untilDay} initial={new Date()} onChange={setUntilDay} />
            <TimeField label={N.untilTime} value={untilTime} onChange={setUntilTime} />
            <Text style={[{ fontSize: 12.5, lineHeight: 19, color: C.muted }, sans(lang)]}>{N.untilHint}</Text>
            <Text style={[{ fontSize: 12.5, lineHeight: 19, color: C.muted }, sans(lang)]}>{t.a.oneLanguage}</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn flex kind="plain" label={t.p.cancel} onPress={() => setWriting(false)} disabled={busy} />
              <Btn flex label={N.send} onPress={send} busy={busy} />
            </View>
          </View>
        )}
        {!list ? <Loading /> : !list.length ? <Empty>{N.none}</Empty> : list.map((a) => (
          <View key={a.id} style={[u.box, { gap: 6 }, !isLive(a, new Date()) && { opacity: 0.6 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[{ fontSize: 12, color: C.muted, flex: 1 }, sans(lang, 700)]}>{fmtDate(a.at, t)}</Text>
              {isAdmin && !isLive(a, new Date()) && <Badge text={N.expired} />}
            </View>
            <Text style={[{ fontSize: 17, lineHeight: 24, color: C.text }, serif(lang)]}>{pick(a.title, lang)}</Text>
            <Text style={[{ fontSize: 14.5, lineHeight: 23, color: C.textSoft }, sans(lang)]}>{pick(a.body, lang)}</Text>
            {isAdmin && !!a.until && isLive(a, new Date()) && (
              <Text style={[{ fontSize: 12, color: C.muted }, sans(lang, 600)]}>
                {fill(N.untilLine, { date: `${fmtDate(a.until, t)}, ${fmtTime(`${a.until.getHours()}:${a.until.getMinutes()}`, lang)}` })}
              </Text>
            )}
            {isAdmin && (
              <Pressable onPress={() => remove(a)} hitSlop={8} accessibilityRole="button" style={{ alignSelf: 'flex-end', minHeight: 36, justifyContent: 'center' }}>
                <Text style={[{ fontSize: 13, color: C.danger }, sans(lang, 800)]}>{t.p.remove}</Text>
              </Pressable>
            )}
          </View>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
