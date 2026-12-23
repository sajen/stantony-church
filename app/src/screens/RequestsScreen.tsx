// Mass bookings and prayer requests. A family sends and follows its own; admins answer them.
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/AppText';
import { TopBar } from '../components/ui';
import { Badge, Btn, Empty, Loading, Segments, TextArea, u } from '../components/adminUi';
import { Chips, DateField, ErrorBox, Label } from '../components/formFields';
import { C, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import {
  answerRequest, sendRequest, useRequests, withdrawRequest, type ChurchRequest, type RequestStatus, type RequestType
} from '../firebase/requests';
import { dateToYmd, fmtDate, fmtTime, fmtYmd, scheduleFor, ymdToDate } from '../utils/dates';
import { track } from '../utils/analytics';
import type { RootScreenProps } from '../navigation/types';

export default function RequestsScreen({ navigation }: RootScreenProps<'Requests'>) {
  const { t } = useSettings();
  const R = t.r;
  const { status, uid } = useAuth();
  const isAdmin = status === 'admin';
  const list = useRequests(isAdmin ? 'admin' : 'family', uid);
  const [filter, setFilter] = useState<'new' | 'mass' | 'prayer'>('new');
  const [adding, setAdding] = useState(false);

  if (status !== 'admin' && status !== 'family') return null;

  const shown = !list ? null : !isAdmin ? list
    : list.filter((r) => (filter === 'new' ? r.status === 'new' : r.type === filter));

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar title={R.title} />
      {isAdmin && (
        <View style={{ padding: 16, paddingBottom: 0 }}>
          <Segments value={filter} onChange={setFilter} options={[['new', R.waiting], ['mass', R.massShort], ['prayer', R.prayerShort]]} />
        </View>
      )}
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {!isAdmin && (adding ? <RequestForm onDone={() => setAdding(false)} /> : <Btn label={`+ ${R.add}`} onPress={() => setAdding(true)} />)}
        {!shown ? <Loading /> : !shown.length ? <Empty>{isAdmin ? t.a.nothing : R.none}</Empty>
          : shown.map((r) => <RequestCard key={r.id} r={r} isAdmin={isAdmin} onOpenFamily={() => navigation.navigate('Profile', { code: r.code })} />)}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function RequestForm({ onDone }: { onDone: () => void }) {
  const { t, lang } = useSettings();
  const R = t.r;
  const toast = useToast();
  const { uid, code, family, member } = useAuth();
  const { config } = useChurchData();
  const [type, setType] = useState<RequestType>('mass');
  const [text, setText] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const day = ymdToDate(date);
  const times = !day ? [] : scheduleFor(config?.schedule, day.getDay()).filter((x) => /mass/i.test(x.title.en || '')).map((x) => x.time);

  const send = async () => {
    if (busy || !uid || !code || !family) return;
    if (!text.trim()) return setErr(R.errText);
    if (type === 'mass' && !date) return setErr(R.errDate);
    if (type === 'mass' && date < dateToYmd(new Date())) return setErr(R.errPast);
    if (type === 'mass' && times.length > 0 && !time) return setErr(R.errTime);
    setBusy(true); setErr('');
    try {
      await sendRequest({
        type, uid, code, name: member?.name || family.name, mobile: member?.mobile || family.mobile, text: text.trim(),
        date: type === 'mass' ? date : '', time: type === 'mass' ? time : ''
      });
      track('request_sent', { type });
      toast(R.sent);
      onDone();
    } catch (e) {
      console.warn('[requests]', (e as Error)?.message);
      setErr(t.p.errSave);
    } finally { setBusy(false); }
  };

  return (
    <View style={u.box}>
      {!!err && <ErrorBox>{err}</ErrorBox>}
      <View style={{ gap: 6 }}>
        <Label>{R.type}</Label>
        <Segments value={type} onChange={(v) => { setType(v); setErr(''); }} options={[['mass', R.mass], ['prayer', R.prayer]]} />
      </View>
      <TextArea label={type === 'mass' ? R.intention : R.prayerText} value={text} onChangeText={setText} />
      {type === 'mass' && (
        <>
          <DateField label={R.date} value={date} initial={new Date()} onChange={(v) => { setDate(v); setTime(''); }} />
          {times.length > 0 && <Chips<string> label={R.time} value={time} onChange={setTime} options={times.map((x) => [x, fmtTime(x, lang)])} />}
        </>
      )}
      <Text style={[{ fontSize: 12.5, lineHeight: 19, color: C.muted }, sans(lang)]}>{R.note}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn flex kind="plain" label={t.p.cancel} onPress={onDone} disabled={busy} />
        <Btn flex label={R.send} onPress={send} busy={busy} />
      </View>
    </View>
  );
}

function RequestCard({ r, isAdmin, onOpenFamily }: { r: ChurchRequest; isAdmin: boolean; onOpenFamily: () => void }) {
  const { t, lang } = useSettings();
  const R = t.r;
  const toast = useToast();
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    try { await job(); } catch (e) { console.warn('[requests]', (e as Error)?.message); toast(t.p.errSave); } finally { setBusy(false); }
  };
  const answer = (s: RequestStatus) => run(() => answerRequest(r.id, s, reply || r.reply));
  const withdraw = () => Alert.alert(R.withdraw, R.withdrawAsk, [
    { text: t.p.cancel, style: 'cancel' },
    { text: R.withdraw, style: 'destructive', onPress: () => run(() => withdrawRequest(r.id)) }
  ]);

  return (
    <View style={u.box}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={[{ flex: 1, fontSize: 15.5, color: C.accent }, serif(lang)]}>{r.type === 'mass' ? R.mass : R.prayer}</Text>
        <Badge text={R.status[r.status]} good={r.status === 'new' ? undefined : r.status !== 'declined'} />
      </View>
      {!!r.date && <Text style={[{ fontSize: 14, color: C.text }, sans(lang, 700)]}>{fmtYmd(r.date, t)}{r.time ? ` · ${fmtTime(r.time, lang)}` : ''}</Text>}
      <Text style={[{ fontSize: 14.5, lineHeight: 22, color: C.text }, sans(lang)]}>{r.text}</Text>
      <Text style={[{ fontSize: 12.5, color: C.muted }, sans(lang)]}>{r.name} · {fmtDate(r.createdAt, t)}</Text>
      {!!r.reply && (
        <View style={{ backgroundColor: C.soft, borderRadius: 12, padding: 12 }}>
          <Text style={[{ fontSize: 13.5, lineHeight: 20, color: C.text }, sans(lang, 600)]}>{R.office}: {r.reply}</Text>
        </View>
      )}
      {isAdmin && (
        <>
          <View style={{ flexDirection: 'row', gap: 18 }}>
            <Pressable onPress={onOpenFamily} hitSlop={8}><Text style={[{ fontSize: 13, color: C.accent }, sans(lang, 800)]}>{r.code}</Text></Pressable>
            {!!r.mobile && <Pressable onPress={() => Linking.openURL(`tel:${r.mobile}`)} hitSlop={8}><Text style={[{ fontSize: 13, color: C.accent }, sans(lang, 800)]}>{t.call}: {r.mobile}</Text></Pressable>}
          </View>
          {r.status === 'new' && (
            <>
              <TextArea label={R.reply} value={reply} onChangeText={setReply} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Btn flex kind="danger" label={R.decline} onPress={() => answer('declined')} disabled={busy} />
                <Btn flex label={R.accept} onPress={() => answer('accepted')} busy={busy} />
              </View>
            </>
          )}
          {r.status === 'accepted' && <Btn kind="plain" label={R.markDone} onPress={() => answer('done')} busy={busy} />}
        </>
      )}
      {!isAdmin && r.status === 'new' && <Btn kind="danger" label={R.withdraw} onPress={withdraw} busy={busy} />}
    </View>
  );
}
