// Parish announcements: everyone reads them; admins write them, and each goes to every phone.
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { TopBar } from '../components/ui';
import { Btn, Empty, hasText, Loading, LocalFields, u } from '../components/adminUi';
import { ErrorBox } from '../components/formFields';
import { C, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { deleteAnnouncement, sendAnnouncement, useAnnouncements, type Announcement } from '../firebase/announcements';
import { fmtDate } from '../utils/dates';
import { track } from '../utils/analytics';
import { pick, type Localized } from '../i18n';

export default function AnnouncementsScreen() {
  const { t, lang } = useSettings();
  const N = t.news;
  const toast = useToast();
  const { status, uid } = useAuth();
  const isAdmin = status === 'admin';
  const list = useAnnouncements();
  const [title, setTitle] = useState<Localized>({});
  const [body, setBody] = useState<Localized>({});
  const [writing, setWriting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const send = () => {
    if (!hasText(title) || !hasText(body)) { setErr(N.errEmpty); return; }
    Alert.alert(N.send, N.sendAsk, [
      { text: t.p.cancel, style: 'cancel' },
      { text: N.send, onPress: async () => {
        setBusy(true); setErr('');
        const trim = (l: Localized) => ({ en: (l.en || '').trim(), ta: (l.ta || '').trim() });
        try {
          await sendAnnouncement({ title: trim(title), body: trim(body) }, uid!);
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
            <Text style={[{ fontSize: 12.5, lineHeight: 19, color: C.muted }, sans(lang)]}>{t.a.oneLanguage}</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn flex kind="plain" label={t.p.cancel} onPress={() => setWriting(false)} disabled={busy} />
              <Btn flex label={N.send} onPress={send} busy={busy} />
            </View>
          </View>
        )}
        {!list ? <Loading /> : !list.length ? <Empty>{N.none}</Empty> : list.map((a) => (
          <View key={a.id} style={[u.box, { gap: 6 }]}>
            <Text style={[{ fontSize: 12, color: C.muted }, sans(lang, 700)]}>{fmtDate(a.at, t)}</Text>
            <Text style={[{ fontSize: 17, lineHeight: 24, color: C.text }, serif(lang)]}>{pick(a.title, lang)}</Text>
            <Text style={[{ fontSize: 14.5, lineHeight: 23, color: C.textSoft }, sans(lang)]}>{pick(a.body, lang)}</Text>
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
