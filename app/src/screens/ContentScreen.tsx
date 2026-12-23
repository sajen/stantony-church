// Admin: events, home slides, church activities and Mass timings. Changes show in every app at once.
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { Badge, Btn, Empty, hasText, Loading, LocalFields, Segments, Select, TimeField, u } from '../components/adminUi';
import { Chips, DateField, ErrorBox, Field } from '../components/formFields';
import { PhotoField } from '../components/FamilyPhoto';
import { C, latin, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { useStorageUrl } from '../firebase/useStorageUrl';
import { deleteContent, saveContent, saveTimings, useContent, type ContentItem, type ContentKind } from '../firebase/content';
import { dateToYmd, fmtDate, fmtTime, ymdToDate } from '../utils/dates';
import { track } from '../utils/analytics';
import { fill, pick } from '../i18n';
import { WEEK, type ChurchConfig, type DayKey } from '../firebase/types';

type Tab = ContentKind | 'timings';

export default function ContentScreen() {
  const { t } = useSettings();
  const A = t.a;
  const { status } = useAuth();
  const [tab, setTab] = useState<Tab>('events');
  if (status !== 'admin') return null;
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar title={A.content} />
      <View style={{ padding: 16, paddingBottom: 12 }}>
        <Segments<Tab> perRow={2} value={tab} onChange={setTab} options={[['events', A.events], ['slides', A.slides], ['timings', A.timings], ['activities', t.activities]]} />
      </View>
      {tab === 'timings' ? <Timings /> : <Items key={tab} kind={tab} />}
    </KeyboardAvoidingView>
  );
}

function Items({ kind }: { kind: ContentKind }) {
  const { t, lang } = useSettings();
  const A = t.a;
  const list = useContent(kind);
  const [editing, setEditing] = useState<ContentItem | null>(null);

  if (editing) return <ItemForm kind={kind} item={editing} onDone={() => setEditing(null)} />;
  const add = () => setEditing({
    id: '', title: {}, detail: {}, imagePath: '', active: true, date: null,
    order: Math.max(0, ...(list || []).map((x) => x.order)) + 1
  });
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 10, paddingBottom: 40 }}>
      <Btn label={`+ ${A.add}`} onPress={add} disabled={!list} />
      {!list ? <Loading /> : !list.length ? <Empty>{A.nothing}</Empty> : list.map((x) => (
        <Pressable key={x.id} onPress={() => setEditing(x)} accessibilityRole="button" style={[u.box, { flexDirection: 'row', alignItems: 'center' }]}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[{ fontSize: 15, color: C.text }, sans(lang, 700)]}>{pick(x.title, lang)}</Text>
            <Text style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{[x.date ? fmtDate(x.date, t) : '', pick(x.detail, lang)].filter(Boolean).join(' · ')}</Text>
          </View>
          {!x.active && <Badge text={A.hidden} />}
          <Text style={{ color: C.chevron, fontSize: 22 }}>›</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function ItemForm({ kind, item, onDone }: { kind: ContentKind; item: ContentItem; onDone: () => void }) {
  const { t } = useSettings();
  const A = t.a;
  const toast = useToast();
  const [x, setX] = useState(item);
  const [ymd, setYmd] = useState(item.date ? dateToYmd(item.date) : '');
  const [time, setTime] = useState(item.date ? `${String(item.date.getHours()).padStart(2, '0')}:${String(item.date.getMinutes()).padStart(2, '0')}` : '');
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const url = useStorageUrl(item.imagePath);
  const set = (patch: Partial<ContentItem>) => setX((o) => ({ ...o, ...patch }));

  const run = async (job: () => Promise<void>) => {
    setBusy(true); setErr('');
    try { await job(); track('admin_content', { kind }); toast(t.p.saved); onDone(); } catch (e) {
      console.warn('[content]', (e as Error)?.message); setErr(t.p.errSave); setBusy(false);
    }
  };
  const save = () => {
    if (!hasText(x.title)) return setErr(A.errTitle);
    const date = ymdToDate(ymd);
    if (kind === 'events' && !date) return setErr(A.errDate);
    if (date) { const [h, m] = (time || '00:00').split(':').map(Number); date.setHours(h, m); }
    run(() => saveContent(kind, { ...x, date }, picked));
  };
  const remove = () => Alert.alert(t.p.remove, A.removeAsk, [
    { text: t.p.cancel, style: 'cancel' },
    { text: t.p.remove, style: 'destructive', onPress: () => run(() => deleteContent(kind, item)) }
  ]);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      {!!err && <ErrorBox>{err}</ErrorBox>}
      <View style={u.box}>
        {kind !== 'activities' && (
          <PhotoField label={A.picture} aspect={kind === 'slides' ? [16, 10] : [4, 3]} maxSide={1600} path={x.imagePath} publicUrl={url} version={0} picked={picked} onChange={setPicked} />
        )}
        <LocalFields label={A.title} value={x.title} onChange={(title) => set({ title })} />
        <LocalFields label={A.detail} value={x.detail} onChange={(detail) => set({ detail })} />
        {kind === 'events' && (
          <>
            <DateField label={A.date} value={ymd} initial={new Date()} onChange={setYmd} />
            <TimeField label={A.time} value={time} onChange={setTime} />
          </>
        )}
        {kind !== 'events' && <Field label={A.order} value={x.order ? String(x.order) : ''} onChangeText={(v) => set({ order: Number(v.replace(/\D/g, '')) || 0 })} keyboardType="number-pad" maxLength={3} />}
        {kind !== 'activities' && <Chips<boolean> label={A.show} value={x.active} onChange={(active) => set({ active })} options={[[true, t.p.yes], [false, t.p.no]]} />}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn flex kind="plain" label={t.p.cancel} onPress={onDone} disabled={busy} />
        <Btn flex label={t.p.save} onPress={save} busy={busy} />
      </View>
      {!!item.id && <Btn kind="danger" label={t.p.remove} onPress={remove} disabled={busy} />}
    </ScrollView>
  );
}

// Sunday and "other days" are always there; any other day of the week can have its own list.
const OWN_DAYS = WEEK.slice(1);
const dayKeys = (schedule: NonNullable<ChurchConfig['schedule']>): DayKey[] => ['sun', 'weekday', ...OWN_DAYS.filter((d) => d in schedule)];

function Timings() {
  const { t, lang } = useSettings();
  const A = t.a;
  const toast = useToast();
  const { config } = useChurchData();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState('');
  const [c, setC] = useState<Required<Pick<ChurchConfig, 'massSummary' | 'schedule' | 'novena'>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  // Filled once; a later live update must not wipe what is being typed.
  useEffect(() => {
    if (config) setC((x) => x || { massSummary: config.massSummary || [], schedule: config.schedule || {}, novena: config.novena || { day: 2, time: '17:30' } });
  }, [config]);
  if (!c) return <Loading />;

  type Items = NonNullable<ChurchConfig['schedule']>[DayKey];
  const DAYS = dayKeys(c.schedule);
  const setDay = (d: DayKey, items: Items) => setC({ ...c, schedule: { ...c.schedule, [d]: items } });
  // Moves a day's list to another day of the week (e.g. Saturday → Friday).
  const moveDay = (from: DayKey, to: DayKey) => {
    const { [from]: items, ...rest } = c.schedule;
    setC({ ...c, schedule: { ...rest, [to]: items || [] } });
    setOpen(to);
  };
  const dropDay = (d: DayKey) => { const { [d]: _, ...rest } = c.schedule; setC({ ...c, schedule: rest }); };
  const free = OWN_DAYS.filter((d) => !(d in c.schedule));
  const addDay = () => { setC({ ...c, schedule: { ...c.schedule, [free[0]]: [] } }); setOpen(free[0]); };
  const save = async () => {
    const days = Object.fromEntries(DAYS.map((d) => [d, (c.schedule[d] || []).slice().sort((a, b) => a.time.localeCompare(b.time))])) as Record<DayKey, Items>;
    if (c.massSummary.some((m) => !hasText(m.label) || !hasText(m.times)) || DAYS.some((d) => days[d]!.some((x) => !x.time || !hasText(x.title)))) return setErr(A.errTimings);
    setBusy(true); setErr('');
    try {
      await saveTimings({ ...c, schedule: days });
      setC({ ...c, schedule: days });
      track('admin_content', { kind: 'timings' });
      toast(t.p.saved);
    } catch (e) { console.warn('[content]', (e as Error)?.message); setErr(t.p.errSave); } finally { setBusy(false); }
  };
  const toggle = (k: string) => setOpen((o) => (o === k ? '' : k));
  const section = (k: string, title: string, sub: string, body: () => React.ReactNode) => (
    <View key={k} style={[u.box, { padding: 0, gap: 0 }]}>
      <Pressable onPress={() => toggle(k)} accessibilityRole="button" accessibilityState={{ expanded: open === k }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, minHeight: 60 }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[{ fontSize: 15.5, lineHeight: 22, color: C.text }, sans(lang, 700)]}>{title}</Text>
          {open !== k && !!sub && <Text numberOfLines={1} style={[{ fontSize: 12.5, color: C.muted, marginTop: 2 }, sans(lang)]}>{sub}</Text>}
        </View>
        <View style={{ transform: [{ rotate: open === k ? '90deg' : '0deg' }] }}><Icon name="chevron" size={18} color={C.chevron} /></View>
      </Pressable>
      {open === k && <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 14 }}>{body()}</View>}
    </View>
  );
  const entry = (i: number, remove: () => void, children: React.ReactNode) => (
    <View key={i} style={{ gap: 10, backgroundColor: C.bgAlt, borderRadius: 14, padding: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={[{ fontSize: 13, color: C.accent }, latin(800)]}>{i + 1}</Text>
        <Pressable onPress={remove} hitSlop={10} accessibilityRole="button"><Text style={[{ fontSize: 13, color: C.danger }, sans(lang, 700)]}>{t.p.remove}</Text></Pressable>
      </View>
      {children}
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 12, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        {section('home', A.homeTimes, c.massSummary.map((m) => pick(m.label, lang)).join(' · '), () => (
          <>
            {c.massSummary.map((m, i) => {
              const set = (patch: Partial<typeof m>) => setC({ ...c, massSummary: c.massSummary.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
              return entry(i, () => setC({ ...c, massSummary: c.massSummary.filter((_, j) => j !== i) }), (
                <>
                  <LocalFields label={A.dayName} value={m.label} onChange={(label) => set({ label })} />
                  <LocalFields label={A.times} value={m.times} onChange={(times) => set({ times })} />
                </>
              ));
            })}
            <Btn kind="plain" label={`+ ${A.add}`} onPress={() => setC({ ...c, massSummary: [...c.massSummary, { label: {}, times: {} }] })} />
          </>
        ))}
        {DAYS.map((d) => {
          const items = c.schedule[d] || [];
          const own = d !== 'sun' && d !== 'weekday';
          const title = d === 'sun' ? A.day.sun : d === 'weekday' ? A.day.weekday : fill(A.day.one, { day: t.days[WEEK.indexOf(d)] });
          return section(d, title, items.filter((x) => x.time).map((x) => fmtTime(x.time, lang)).join(' · ') || (own ? A.day.none : ''), () => (
            <>
              {own && (
                <>
                  <Select label={A.dayName} value={d} onChange={(v) => moveDay(d, v as DayKey)}
                    options={OWN_DAYS.filter((x) => x === d || !(x in c.schedule)).map((x) => [x, t.days[WEEK.indexOf(x)]])} />
                  {!items.length && <Text style={[{ fontSize: 12.5, lineHeight: 19, color: C.muted }, sans(lang)]}>{A.day.noneSub}</Text>}
                </>
              )}
              {items.map((x, i) => {
                const set = (patch: Partial<typeof x>) => setDay(d, items.map((o, j) => (j === i ? { ...o, ...patch } : o)));
                return entry(i, () => setDay(d, items.filter((_, j) => j !== i)), (
                  <>
                    <TimeField label={A.time} value={x.time} onChange={(time) => set({ time })} />
                    <LocalFields label={A.title} value={x.title} onChange={(title) => set({ title })} />
                  </>
                ));
              })}
              <Btn kind="plain" label={`+ ${A.add}`} onPress={() => setDay(d, [...items, { time: '', title: {} }])} />
              {own && <Btn kind="danger" label={A.day.remove} onPress={() => dropDay(d)} />}
            </>
          ));
        })}
        {free.length > 0 && <Btn kind="plain" label={`+ ${A.day.add}`} onPress={addDay} />}
        {section('novena', A.novena, `${t.days[c.novena.day]} · ${fmtTime(c.novena.time, lang)}`, () => (
          <>
            <Select label={A.dayName} value={String(c.novena.day)} onChange={(v) => setC({ ...c, novena: { ...c.novena, day: Number(v) } })} options={t.days.map((x, i) => [String(i), x])} />
            <TimeField label={A.time} value={c.novena.time} onChange={(time) => setC({ ...c, novena: { ...c.novena, time } })} />
          </>
        ))}
      </ScrollView>
      <View style={{ padding: 16, paddingBottom: insets.bottom + 12, gap: 10, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.bg }}>
        {!!err && <ErrorBox>{err}</ErrorBox>}
        <Btn label={t.p.save} onPress={save} busy={busy} />
      </View>
    </View>
  );
}
