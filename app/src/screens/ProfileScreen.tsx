import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '../components/AppText';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { getFirestore, doc, onSnapshot } from '@react-native-firebase/firestore';
import { TopBar, RoundButton } from '../components/ui';
import { GlowCard } from '../components/GlowCard';
import { Icon } from '../components/Icon';
import { Payments } from '../components/Payments';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { pick } from '../i18n';
import { FamilyPhoto } from '../components/FamilyPhoto';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { familyFromDoc, snapExists } from '../firebase/fs';
import type { Family, Member } from '../firebase/types';
import { ageOf, fmtDate, fmtDayMonth, fmtYmd, isPaidUp } from '../utils/dates';
import type { RootScreenProps } from '../navigation/types';

export default function ProfileScreen({ navigation, route }: RootScreenProps<'Profile'>) {
  usePreventScreenCapture('profile');   // family photos and personal details
  const { t, lang } = useSettings();
  const toast = useToast();
  const auth = useAuth();
  const code = route.params.code;
  const isAdmin = auth.status === 'admin';
  const isOwn = auth.status === 'family' && auth.code === code;

  const [adminView, setAdminView] = useState<Family | null | undefined>(undefined);
  const [openIdx, setOpenIdx] = useState(0);

  // Admins watch any family live; a family uses its own live record from AuthProvider.
  useEffect(() => {
    if (!isAdmin) return;
    return onSnapshot(
      doc(getFirestore(), 'families', code),
      (snap) => setAdminView(snapExists(snap) ? familyFromDoc(code, snap.data()) : null),
      () => setAdminView(null)
    );
  }, [isAdmin, code]);

  // Leave the screen after signing out (only on a real sign-out, not while sign-in is still settling).
  const prevStatus = useRef(auth.status);
  useEffect(() => {
    const was = prevStatus.current;
    prevStatus.current = auth.status;
    if ((was === 'family' || was === 'admin') && auth.status === 'signedOut') navigation.goBack();
  }, [auth.status]);

  const settling = auth.status === 'loading' || auth.status === 'signedOut';
  const fam: Family | null | undefined = settling ? undefined : isAdmin ? adminView : isOwn ? auth.family : null;

  const P = t.p;
  const logout = async () => { await auth.signOut(); toast(P.signedOut); };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar
        title={P.profile}
        right={isAdmin && fam ? (
          <RoundButton label={P.editFamily} bg={C.accent} onPress={() => navigation.navigate('Editor', { code, isNew: false })}>
            <Icon name="pencil" size={20} color={C.onDark} />
          </RoundButton>
        ) : undefined}
      />
      {fam === undefined || (isOwn && !fam) ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={C.accent} /></View>
      ) : !fam ? (
        <View style={{ padding: 24 }}><Text style={[{ color: C.muted, fontSize: 14 }, sans(lang)]}>{P.notFound}</Text></View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
          <GlowCard style={{ padding: 18 }}>
            {!!fam.photoPath && (
              <View style={{ marginBottom: 14 }}>
                <FamilyPhoto path={fam.photoPath} version={fam.photoAt} caption={fam.name} style={s.familyPhoto} fallback={<View style={[s.familyPhoto, { backgroundColor: C.tintDark }]} />} />
              </View>
            )}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <View style={s.codeChip}><Text style={[{ fontSize: 12, color: C.goldLight, letterSpacing: 0.7 }, latin(800)]}>{fam.code}</Text></View>
            </View>
            <Text style={[{ fontSize: 23, lineHeight: 29, color: C.onDark, marginTop: 10 }, serif('en')]}>{fam.name}</Text>
            <View style={{ gap: 4, marginTop: 10 }}>
              {[[P.anbiyam, fam.anbiyam || '—'], [P.address, fam.address || '—'], [P.mobile, fam.mobile]].map(([k, v]) => (
                <Text key={k} style={[{ fontSize: 13, lineHeight: 19, color: C.goldText }, sans(lang)]}>
                  <Text style={[{ color: C.goldLight }, sans(lang, 700)]}>{k}: </Text>{v}
                </Text>
              ))}
            </View>
          </GlowCard>

          <PaidCard fam={fam} />
          <Payments fam={fam} adminUid={isAdmin ? auth.uid : null} />

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 22, marginBottom: 10, marginHorizontal: 4 }}>
            <Text style={[{ fontSize: 18, color: C.text }, serif(lang)]}>{P.members}</Text>
            <Text style={[{ fontSize: 13, color: C.accent }, latin(800)]}>{fam.members.length}</Text>
          </View>
          <View style={{ gap: 10 }}>
            {fam.members.map((m, i) => (
              <MemberCard key={m.id} m={m} open={openIdx === i} onToggle={() => setOpenIdx(openIdx === i ? -1 : i)} />
            ))}
          </View>

          {isOwn && (
            <>
              <Pressable onPress={logout} style={s.logout}>
                <Text style={[{ fontSize: 14, color: C.danger }, sans(lang, 800)]}>{P.logout}</Text>
              </Pressable>
              <Text style={[{ fontSize: 12, color: C.muted, textAlign: 'center', marginTop: 12 }, sans(lang)]}>{P.deleteNote}</Text>
            </>
          )}
        </ScrollView>
      )}
    </View>
  );
}

function PaidCard({ fam }: { fam: Family }) {
  const { t, lang } = useSettings();
  const paid = isPaidUp(fam.lastPaid);
  return (
    <View style={s.paid}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[{ fontSize: 12, color: C.muted }, sans(lang, 800)]}>{t.p.lastPaid}</Text>
        <Text style={[{ fontSize: 18, color: C.text, marginTop: 2 }, serif(lang)]}>{fam.lastPaid ? fmtDate(fam.lastPaid, t) : t.p.notPaid}</Text>
        {fam.amount != null && <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 1 }, latin(400)]}>₹ {fam.amount}</Text>}
      </View>
      <View style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: paid ? C.okBg : C.dangerBg }}>
        <Text style={[{ fontSize: 12, color: paid ? C.okFg : C.danger }, sans(lang, 800)]}>{paid ? t.p.upToDate : t.p.due}</Text>
      </View>
    </View>
  );
}

function MemberCard({ m, open, onToggle }: { m: Member; open: boolean; onToggle: () => void }) {
  const { t, lang } = useSettings();
  const { activities } = useChurchData();
  const joined = activities.filter((a) => m.activities.includes(a.id)).map((a) => pick(a.title, lang)).join(', ');
  const P = t.p, F = P.f;
  const age = ageOf(m.dob);
  const gender = m.gender === 'F' ? P.female : P.male;
  const marital = m.marital === 'M' ? P.married : m.marital === 'W' ? P.widowed : P.single;
  const sub = [m.head ? '' : m.relation, gender, age != null ? `${age} ${P.age}` : ''].filter(Boolean).join(' · ');
  const rows = ([
    [F.dob, fmtYmd(m.dob, t)], [F.baptism, fmtYmd(m.baptism, t)], [F.communion, fmtYmd(m.communion, t)],
    [F.confirmation, fmtYmd(m.confirmation, t)], [F.marital, marital], [F.marriage, m.marital !== 'S' ? fmtYmd(m.marriage, t) : ''],
    [F.education, m.education], [F.profession, m.profession], [F.mobile, m.mobile], [F.blood, m.blood],
    [F.feast, fmtDayMonth(m.feast, t)]
  ] as [string, string][]).filter(([, v]) => !!v);

  return (
    <View style={s.member}>
      <Pressable onPress={onToggle} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }} accessibilityRole="button" accessibilityState={{ expanded: open }}>
        <FamilyPhoto
          path={m.photoPath}
          version={m.photoAt}
          caption={m.name}
          style={s.initial}
          fallback={
            <View style={[s.initial, { backgroundColor: m.head ? C.accent : C.soft }]}>
              <Text style={[{ fontSize: 18, color: m.head ? C.goldLight : C.accent }, latin(700)]}>{(m.name || '?').trim().charAt(0).toUpperCase()}</Text>
            </View>
          }
        />
        <View style={{ flex: 1, minWidth: 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <Text style={[{ fontSize: 15, color: C.text }, sans('en', 800)]}>{m.name}</Text>
            {m.head && <View style={s.headChip}><Text style={[{ fontSize: 10, color: C.accent }, sans(lang, 800)]}>{P.head}</Text></View>}
          </View>
          <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{sub}</Text>
        </View>
        <Text style={{ color: C.faint, fontSize: 20, transform: [{ rotate: open ? '90deg' : '0deg' }] }}>›</Text>
      </Pressable>
      {open && (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {rows.map(([label, value]) => (
            <View key={label} style={s.cell}>
              <Text style={[{ fontSize: 11, lineHeight: 15, color: C.muted }, sans(lang, 700)]}>{label}</Text>
              <Text style={[{ fontSize: 13.5, lineHeight: 18, color: C.text, marginTop: 2 }, sans(lang, 700)]}>{value}</Text>
            </View>
          ))}
          {!!joined && (
            <View style={[s.cell, { width: '100%' }]}>
              <Text style={[{ fontSize: 11, lineHeight: 15, color: C.muted }, sans(lang, 700)]}>{t.a.activities}</Text>
              <Text style={[{ fontSize: 13.5, lineHeight: 20, color: C.text, marginTop: 2 }, sans(lang, 700)]}>{joined}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  codeChip: { backgroundColor: C.tintDarkStrong, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  paid: { marginTop: 12, borderRadius: 18, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  familyPhoto: { width: '100%', aspectRatio: 4 / 3, borderRadius: 14 },
  member: { backgroundColor: C.card, borderRadius: 18, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  initial: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  headChip: { backgroundColor: C.soft, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  cell: { width: '48.5%', backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 9 },
  logout: { marginTop: 20, minHeight: 52, borderRadius: 16, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' }
});
