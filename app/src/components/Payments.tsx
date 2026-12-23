// Subscription payments on the family profile: the family sees them, admins add and remove.
import React, { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { Text } from './AppText';
import { Btn, u } from './adminUi';
import { DateField, ErrorBox, Field } from './formFields';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { addPayment, deletePayment, usePayments, type Payment } from '../firebase/payments';
import { dateToYmd, fmtDate } from '../utils/dates';
import { track } from '../utils/analytics';
import type { Family } from '../firebase/types';

export function Payments({ fam, adminUid }: { fam: Family; adminUid: string | null }) {
  const { t, lang } = useSettings();
  const Y = t.pay;
  const toast = useToast();
  const list = usePayments(fam.code);
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState('');
  const [paidOn, setPaidOn] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  if (!adminUid && !list.length) return null;

  const open = () => { setAmount(fam.amount ? String(fam.amount) : ''); setPaidOn(dateToYmd(new Date())); setNote(''); setErr(''); setAdding(true); };
  const save = async () => {
    if (!(Number(amount) > 0) || !paidOn || paidOn > dateToYmd(new Date())) { setErr(Y.err); return; }
    setBusy(true); setErr('');
    try {
      await addPayment(fam, { amount: Number(amount), paidOn, note }, adminUid!);
      track('admin_payment');
      setAdding(false); toast(t.p.saved);
    } catch (e) { console.warn('[payments]', (e as Error)?.message); setErr(t.p.errSave); } finally { setBusy(false); }
  };
  const remove = (p: Payment) => Alert.alert(t.p.remove, `${fmtDate(p.paidOn, t)} · ₹ ${p.amount}`, [
    { text: t.p.cancel, style: 'cancel' },
    { text: t.p.remove, style: 'destructive', onPress: () => { deletePayment(fam, p, list).catch(() => toast(t.p.errSave)); } }
  ]);

  return (
    <View style={[u.box, { marginTop: 12 }]}>
      <Text style={[{ fontSize: 16, color: C.text }, serif(lang)]}>{Y.title}</Text>
      {!list.length && <Text style={[{ fontSize: 13, color: C.muted }, sans(lang)]}>{Y.none}</Text>}
      {list.map((p) => (
        <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 14, color: C.text }, sans(lang, 700)]}>{fmtDate(p.paidOn, t)}</Text>
            {!!p.note && <Text style={[{ fontSize: 12.5, color: C.muted }, sans(lang)]}>{p.note}</Text>}
          </View>
          <Text style={[{ fontSize: 14, color: C.text }, latin(700)]}>₹ {p.amount}</Text>
          {!!adminUid && (
            <Pressable onPress={() => remove(p)} hitSlop={10} accessibilityRole="button" accessibilityLabel={t.p.remove}>
              <Text style={[{ fontSize: 16, color: C.danger }, latin(700)]}>✕</Text>
            </Pressable>
          )}
        </View>
      ))}
      {adding ? (
        <View style={{ gap: 12 }}>
          {!!err && <ErrorBox>{err}</ErrorBox>}
          <Field label={t.p.amount} value={amount} onChangeText={(v) => setAmount(v.replace(/[^\d]/g, ''))} keyboardType="number-pad" maxLength={7} />
          <DateField label={Y.date} value={paidOn} onChange={setPaidOn} />
          <Field label={Y.note} value={note} onChangeText={setNote} maxLength={100} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn flex kind="plain" label={t.p.cancel} onPress={() => setAdding(false)} disabled={busy} />
            <Btn flex label={t.p.save} onPress={save} busy={busy} />
          </View>
        </View>
      ) : !!adminUid && <Btn kind="plain" label={`+ ${Y.add}`} onPress={open} />}
    </View>
  );
}
