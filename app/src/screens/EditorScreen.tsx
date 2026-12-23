// Admin: create or edit a family and its members.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { TopBar } from '../components/ui';
import { Chips, DateField, ErrorBox, Field } from '../components/formFields';
import { PhotoField } from '../components/FamilyPhoto';
import { PASSWORD_MAX, PASSWORD_MIN, PasswordReset } from '../components/PasswordReset';
import { MultiChips, Pills } from '../components/adminUi';
import { useAnbiyams } from '../firebase/directory';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { pick } from '../i18n';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { digitsOnly } from '../firebase/authHelpers';
import { loadDefaultPassword } from '../firebase/session';
import { draftFromFamily, FAMILY_PHOTO, fetchFamily, newDraft, saveFamily, SaveError, type FamilyDraft } from '../firebase/families';
import { emptyMember, type Gender, type Marital, type Member } from '../firebase/types';
import { fmtDayMonth, fmtYmd } from '../utils/dates';
import type { RootScreenProps } from '../navigation/types';

export default function EditorScreen({ navigation, route }: RootScreenProps<'Editor'>) {
  usePreventScreenCapture('editor');   // family photos and personal details
  const { t, lang } = useSettings();
  const P = t.p, F = P.f;
  const toast = useToast();
  const anbiyams = useAnbiyams();
  const { activities } = useChurchData();
  const { uid, status } = useAuth();
  const { code, isNew } = route.params;
  const scroll = useRef<ScrollView>(null);

  const [draft, setDraft] = useState<FamilyDraft | null>(isNew ? newDraft(code) : null);
  const [openIdx, setOpenIdx] = useState(isNew ? 0 : -1);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isNew) {
      loadDefaultPassword().then((p) => { if (p) setDraft((d) => (d && !d.password ? { ...d, password: p } : d)); });
      return;
    }
    fetchFamily(code)
      .then((f) => (f ? setDraft(draftFromFamily(f)) : setErr(P.notFound)))
      .catch(() => setErr(t.error));
  }, [code, isNew]);

  if (status !== 'admin') return null;

  const setFam = <K extends keyof FamilyDraft>(k: K, v: FamilyDraft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const setMem = (i: number, patch: Partial<Member>) =>
    setDraft((d) => (d ? { ...d, members: d.members.map((m, j) => (j === i ? { ...m, ...patch } : m)) } : d));

  const setPhoto = (key: string, uri: string | null) =>
    setDraft((d) => (d ? { ...d, picked: { ...d.picked, [key]: uri } } : d));

  const fail = (msg: string, memberIdx?: number) => {
    setErr(msg);
    if (memberIdx != null) setOpenIdx(memberIdx);
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const save = async () => {
    if (!draft || saving || !uid) return;
    if (!draft.code || !draft.name.trim() || !draft.mobile.trim()) return fail(P.errFamily);
    if (digitsOnly(draft.mobile).length !== 10) return fail(P.errMobile);
    if (isNew && draft.password.length < PASSWORD_MIN) return fail(P.errPassword);
    const bad = draft.members.findIndex((m) => !m.name.trim());
    if (bad > -1) return fail(P.errName, bad);

    setErr(''); setSaving(true);
    try {
      const saved = await saveFamily(draft, isNew, uid);
      toast(P.saved);
      if (isNew) navigation.replace('Profile', { code: saved });
      else navigation.goBack();
    } catch (e) {
      fail(e instanceof SaveError ? P[e.key] : P.errSave);
    } finally {
      setSaving(false);
    }
  };

  const saveBtn = (
    <Pressable onPress={save} disabled={saving || !draft} style={s.saveTop}>
      {saving ? <ActivityIndicator color={C.onDark} /> : <Text style={[{ fontSize: 14, color: C.onDark }, sans(lang, 800)]}>{P.save}</Text>}
    </Pressable>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bgAlt }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar title={isNew ? P.newFamily : P.editFamily} right={saveBtn} />
      {!draft ? (
        <View style={{ padding: 24 }}>{err ? <ErrorBox>{err}</ErrorBox> : <ActivityIndicator color={C.accent} />}</View>
      ) : (
        <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, paddingBottom: 30, gap: 14 }} keyboardShouldPersistTaps="handled">
          {!!err && <ErrorBox>{err}</ErrorBox>}

          <View style={s.box}>
            <Text style={[{ fontSize: 16, color: C.accent }, serif(lang)]}>{P.familyDetails}</Text>
            <Field label={P.familyCode} value={draft.code} readOnly />
            <PhotoField label={P.familyPhoto} aspect={[4, 3]} path={draft.photoPath} version={draft.photoAt} picked={draft.picked[FAMILY_PHOTO]} onChange={(u) => setPhoto(FAMILY_PHOTO, u)} />
            <Field label={P.familyName} value={draft.name} onChangeText={(v) => setFam('name', v)} autoCapitalize="words" />
            <Field label={P.mobile} value={draft.mobile} onChangeText={(v) => setFam('mobile', v)} keyboardType="phone-pad" maxLength={15} />
            {isNew
              ? <Field label={P.initPass} value={draft.password} onChangeText={(v) => setFam('password', v)} autoCapitalize="none" maxLength={PASSWORD_MAX} />
              : null}
            <Field label={P.anbiyam} value={draft.anbiyam} onChangeText={(v) => setFam('anbiyam', v)} autoCapitalize="words" />
            {anbiyams.length > 0 && (
              <View style={{ marginHorizontal: -16, marginTop: -6 }}>
                <Pills value={draft.anbiyam} onChange={(v) => setFam('anbiyam', v)} options={anbiyams.map((a) => [a, a])} />
              </View>
            )}
            <Field label={P.address} value={draft.address} onChangeText={(v) => setFam('address', v)} />
            <DateField label={P.lastPaid} value={draft.lastPaid} onChange={(v) => setFam('lastPaid', v)} />
            <Field label={P.amount} value={draft.amount} onChangeText={(v) => setFam('amount', v.replace(/[^\d]/g, ''))} keyboardType="number-pad" />
          </View>

          {draft.members.map((m, i) => {
            const open = openIdx === i;
            const summary = [m.head ? P.head : m.relation, m.gender === 'F' ? P.female : P.male, m.dob ? fmtYmd(m.dob, t) : ''].filter(Boolean).join(' · ');
            return (
              <View key={m.id} style={[s.box, { padding: 0, gap: 0, overflow: 'hidden' }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingLeft: 8, paddingRight: 12 }}>
                  <Pressable onPress={() => setOpenIdx(open ? -1 : i)} style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 4, minHeight: 48 }}>
                    <View style={s.num}><Text style={[{ fontSize: 13, color: C.onDark }, latin(800)]}>{i + 1}</Text></View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text numberOfLines={1} style={[{ fontSize: 15.5, color: C.text }, serif(lang)]}>{m.name || `${P.member} ${i + 1}`}</Text>
                      <Text numberOfLines={1} style={[{ fontSize: 12, color: C.muted, marginTop: 1 }, sans(lang)]}>{summary}</Text>
                    </View>
                    <Text style={{ color: C.chevron, fontSize: 22, width: 20, textAlign: 'center', transform: [{ rotate: open ? '90deg' : '0deg' }] }}>›</Text>
                  </Pressable>
                  {draft.members.length > 1 && (
                    <Pressable
                      onPress={() => { setDraft((d) => d && { ...d, members: d.members.filter((_, j) => j !== i) }); setOpenIdx(-1); }}
                      style={s.remove}
                    >
                      <Text style={[{ fontSize: 12, color: C.danger }, sans(lang, 800)]}>{P.remove}</Text>
                    </Pressable>
                  )}
                </View>
                {open && (
                  <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 18, gap: 14, borderTopWidth: 1, borderTopColor: C.divider }}>
                    <PhotoField label={P.memberPhoto} aspect={[1, 1]} path={m.photoPath} version={m.photoAt} picked={draft.picked[m.id]} onChange={(u) => setPhoto(m.id, u)} />
                    <Field label={F.name} value={m.name} onChangeText={(v) => setMem(i, { name: v })} autoCapitalize="words" />
                    <Chips<boolean> label={F.head} value={m.head} onChange={(v) => setMem(i, { head: v })} options={[[true, P.yes], [false, P.no]]} />
                    {!m.head && <Field label={F.relation} value={m.relation} onChangeText={(v) => setMem(i, { relation: v })} autoCapitalize="words" />}
                    <Chips<Gender> label={F.gender} value={m.gender} onChange={(v) => setMem(i, { gender: v })} options={[['M', P.male], ['F', P.female]]} />
                    <DateField label={F.dob} value={m.dob} onChange={(v) => setMem(i, { dob: v })} />
                    <DateField label={F.baptism} value={m.baptism} onChange={(v) => setMem(i, { baptism: v })} />
                    <DateField label={F.communion} value={m.communion} onChange={(v) => setMem(i, { communion: v })} />
                    <DateField label={F.confirmation} value={m.confirmation} onChange={(v) => setMem(i, { confirmation: v })} />
                    <Chips<Marital> label={F.marital} value={m.marital} onChange={(v) => setMem(i, { marital: v })} options={[['S', P.single], ['M', P.married], ['W', P.widowed]]} />
                    {m.marital !== 'S' && <DateField label={F.marriage} value={m.marriage} onChange={(v) => setMem(i, { marriage: v })} />}
                    <Field label={F.education} value={m.education} onChangeText={(v) => setMem(i, { education: v })} />
                    <Field label={F.profession} value={m.profession} onChangeText={(v) => setMem(i, { profession: v })} />
                    <Field label={F.mobile} value={m.mobile} onChangeText={(v) => setMem(i, { mobile: v })} keyboardType="phone-pad" maxLength={15} />
                    <Field label={F.blood} value={m.blood} onChangeText={(v) => setMem(i, { blood: v.toUpperCase() })} autoCapitalize="characters" maxLength={4} />
                    <DateField label={F.feast} value={m.feast ? `2024-${m.feast}` : ''} onChange={(v) => setMem(i, { feast: v.slice(5) })} format={(v, str) => fmtDayMonth(v.slice(5), str)} />
                    {activities.length > 0 && (
                      <MultiChips label={t.a.activities} value={m.activities} onChange={(v) => setMem(i, { activities: v })} options={activities.map((a) => [a.id, pick(a.title, lang)])} />
                    )}
                  </View>
                )}
              </View>
            );
          })}

          <Pressable
            onPress={() => {
              setDraft((d) => d && { ...d, members: [...d.members, emptyMember()] });
              setOpenIdx(draft.members.length);
              setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 100);
            }}
            style={s.add}
          >
            <Text style={[{ fontSize: 14.5, color: C.accent }, sans(lang, 800)]}>+ {P.addMember}</Text>
          </Pressable>

          <Pressable onPress={save} disabled={saving} style={s.saveBottom}>
            {saving ? <ActivityIndicator color={C.onDark} /> : <Text style={[{ fontSize: 15, color: C.onDark }, sans(lang, 800)]}>{P.save}</Text>}
          </Pressable>

          {!isNew && <PasswordReset code={draft.code} />}
        </ScrollView>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.border, padding: 16, gap: 14 },
  num: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  remove: { backgroundColor: C.dangerBg, borderRadius: 10, height: 36, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  add: { borderWidth: 2, borderStyle: 'dashed', borderColor: C.borderDashed, borderRadius: 20, minHeight: 60, alignItems: 'center', justifyContent: 'center' },
  saveTop: { backgroundColor: C.accent, height: 44, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center', justifyContent: 'center', minWidth: 72 },
  saveBottom: { backgroundColor: C.accent, borderRadius: 16, minHeight: 54, alignItems: 'center', justifyContent: 'center' }
});
