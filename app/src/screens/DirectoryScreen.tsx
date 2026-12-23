// Admin: all families, by anbiyam; members, by church activity; families whose subscription is due.
import React, { useMemo, useState } from 'react';
import { Linking, Pressable, SectionList, View } from 'react-native';
import { Text } from '../components/AppText';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { TopBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { Badge, Empty, Loading, SearchBox, Segments, Select } from '../components/adminUi';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { groupKey, matches, useAllFamilies } from '../firebase/directory';
import { fmtDate, isPaidUp } from '../utils/dates';
import { count, fill, pick } from '../i18n';
import type { Family, Member } from '../firebase/types';
import type { RootScreenProps } from '../navigation/types';

const ALL = 'all', NONE = 'none';
type Mode = 'anbiyam' | 'activity' | 'due';
type Row = { key: string; fam: Family; member?: Member };
type Section = { title: string; count: string; data: Row[] };

export default function DirectoryScreen({ navigation }: RootScreenProps<'Directory'>) {
  usePreventScreenCapture('directory');   // personal details of every family
  const { t, lang } = useSettings();
  const A = t.a;
  const toast = useToast();
  const { status } = useAuth();
  const { activities } = useChurchData();
  const { families, error } = useAllFamilies();
  const [mode, setMode] = useState<Mode>('anbiyam');
  const [anbiyam, setAnbiyam] = useState(ALL);
  const [activity, setActivity] = useState(ALL);
  const [search, setSearch] = useState('');

  // Anbiyams as written in the records, joined when only spacing or dots differ.
  const groups = useMemo(() => {
    const m = new Map<string, string>();
    for (const f of families || []) {
      const k = groupKey(f.anbiyam) || NONE;
      if (!m.has(k)) m.set(k, f.anbiyam.trim() || A.noAnbiyam);
    }
    return [...m].sort((a, b) => (a[0] === NONE ? 1 : b[0] === NONE ? -1 : a[1].localeCompare(b[1])));
  }, [families, A]);

  const sections = useMemo<Section[]>(() => {
    const list = (families || []).filter((f) => anbiyam === ALL || (groupKey(f.anbiyam) || NONE) === anbiyam);
    if (mode === 'activity') {
      const q = search.trim().toLowerCase();
      const people = list.flatMap((fam) => fam.members.map((member) => ({ key: `${fam.code}/${member.id}`, fam, member })))
        .filter((r) => !q || [r.member.name, r.member.mobile, r.fam.code, r.fam.name].some((v) => v.toLowerCase().includes(q)))
        .sort((a, b) => a.member.name.localeCompare(b.member.name));
      const known = new Set(activities.map((a) => a.id));
      const of = (id: string) => people.filter((r) => (id === NONE ? !r.member.activities.some((x) => known.has(x)) : r.member.activities.includes(id)));
      return [...activities.map((a) => [a.id, pick(a.title, lang)]), ...(activity === NONE ? [[NONE, A.noActivity]] : [])]
        .filter(([id]) => activity === ALL || id === activity)
        .map(([id, title]) => { const data = of(id); return { title, count: count(data.length, A.member1, A.membersN), data }; })
        .filter((s) => activity !== ALL || s.data.length);
    }
    const shown = list.filter((f) => matches(f, search) && (mode !== 'due' || !isPaidUp(f.lastPaid)));
    return groups.map(([k, title]) => {
      const data = shown.filter((f) => (groupKey(f.anbiyam) || NONE) === k).map((fam) => ({ key: fam.code, fam }));
      return { title, data, count: `${count(data.length, A.family1, A.familiesN)} · ${count(data.reduce((n, r) => n + r.fam.members.length, 0), A.member1, A.membersN)}` };
    }).filter((s) => s.data.length);
  }, [families, groups, activities, mode, anbiyam, activity, search, lang, A]);

  if (status !== 'admin') return null;

  const remind = (f: Family) => {
    const text = fill(A.remindText, { name: f.name, date: f.lastPaid ? fmtDate(f.lastPaid, t) : t.p.notPaid });
    Linking.openURL(`https://wa.me/91${f.mobile.slice(-10)}?text=${encodeURIComponent(text)}`).catch(() => toast(t.error));
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar title={A.directory} />
      <View style={{ gap: 10, padding: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
        <Segments<Mode> value={mode} onChange={setMode} options={[['anbiyam', A.byAnbiyam], ['activity', A.byActivity], ['due', A.subDue]]} />
        <SearchBox value={search} onChange={setSearch} placeholder={A.searchHint} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Select label={t.p.anbiyam} value={anbiyam} onChange={setAnbiyam} options={[[ALL, A.allAnbiyams], ...groups]} />
          {mode === 'activity' && (
            <Select label={A.activity} value={activity} onChange={setActivity} options={[[ALL, A.allActivities], ...activities.map((a) => [a.id, pick(a.title, lang)] as [string, string]), [NONE, A.noActivity]]} />
          )}
        </View>
      </View>
      {error ? <Empty>{t.error}</Empty> : !families ? <Loading /> : (
        <SectionList
          sections={sections}
          keyExtractor={(r) => r.key}
          stickySectionHeadersEnabled
          initialNumToRender={20}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 30 }}
          ListEmptyComponent={<Empty>{A.nothing}</Empty>}
          renderSectionHeader={({ section }) => (
            <View style={{ backgroundColor: C.bgAlt, paddingHorizontal: 18, paddingVertical: 10 }}>
              <Text style={[{ fontSize: 15, lineHeight: 22, color: C.accent }, serif(lang)]}>{section.title}</Text>
              <Text style={[{ fontSize: 12, color: C.muted }, sans(lang, 700)]}>{section.count}</Text>
            </View>
          )}
          renderItem={({ item: { fam, member } }) => (
            <Pressable onPress={() => navigation.navigate('Profile', { code: fam.code })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.divider }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={[{ fontSize: 15, color: C.text }, sans(lang, 700)]}>{member ? member.name : fam.name}</Text>
                {!!member && (
                  <Text numberOfLines={1} style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{[fam.name, fam.anbiyam].filter(Boolean).join(' · ')}</Text>
                )}
                <Text numberOfLines={1} style={[{ fontSize: 12.5, color: C.textMid, marginTop: 2 }, latin(600)]}>{[fam.code, member ? member.mobile : fam.mobile].filter(Boolean).join(' · ')}</Text>
              </View>
              {mode === 'due' && !!fam.mobile && (
                <Pressable onPress={() => remind(fam)} hitSlop={6} accessibilityRole="button" style={{ minHeight: 40, justifyContent: 'center', borderRadius: 12, paddingHorizontal: 12, backgroundColor: C.soft }}>
                  <Text style={[{ fontSize: 12.5, color: C.accent }, sans(lang, 800)]}>{A.remind}</Text>
                </Pressable>
              )}
              {mode === 'anbiyam' && <Badge text={isPaidUp(fam.lastPaid) ? t.p.upToDate : t.p.due} good={isPaidUp(fam.lastPaid)} />}
              <Icon name="chevron" size={16} color={C.chevron} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
