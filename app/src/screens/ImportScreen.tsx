// Admin: create many families from an Excel sheet. Logins and records are made by the
// importFamilies Cloud Function; families already saved are never changed.
import React, { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, View } from 'react-native';
import { Text } from '../components/AppText';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { TopBar } from '../components/ui';
import { Btn, u } from '../components/adminUi';
import { ErrorBox, Field } from '../components/formFields';
import { PASSWORD_MAX, PASSWORD_MIN } from '../components/PasswordReset';
import { C, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useAuth } from '../firebase/AuthProvider';
import { useChurchData } from '../firebase/ChurchDataProvider';
import { callFunction } from '../firebase/functions';
import { loadDefaultPassword } from '../firebase/session';
import { parseFamilies, SheetError, templateFile, type ImportFamily, type ParsedImport } from '../utils/importSheet';
import { fromBase64, toBase64 } from '../utils/base64';
import { track } from '../utils/analytics';
import { downloadBlob } from '../utils/download';
import { count, fill } from '../i18n';
import type { RootScreenProps } from '../navigation/types';

const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_FILE = 8 * 1024 * 1024;
const PER_CALL = 10;   // the function accepts up to 20
type Result = { code: string; status: 'created' | 'exists' | 'loginExists' | 'invalid' | 'failed' };

export default function ImportScreen({ navigation }: RootScreenProps<'Import'>) {
  const { t, lang } = useSettings();
  const A = t.a;
  const { status } = useAuth();
  const { activities } = useChurchData();
  const [password, setPassword] = useState('');
  const [file, setFile] = useState('');
  const [parsed, setParsed] = useState<ParsedImport | null>(null);
  const [results, setResults] = useState<Result[] | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [reading, setReading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { loadDefaultPassword().then((p) => { if (p) setPassword((x) => x || p); }); }, []);

  // Leaving halfway would hide which families were created.
  useEffect(() => navigation.addListener('beforeRemove', (e) => { if (progress !== null) e.preventDefault(); }), [navigation, progress]);

  if (status !== 'admin') return null;

  const template = async () => {
    setErr('');
    try {
      if (Platform.OS === 'web') {
        downloadBlob(new Blob([templateFile(activities) as BlobPart], { type: XLSX }), 'st-antony-families.xlsx');
        return;
      }
      const path = `${FileSystem.cacheDirectory}st-antony-families.xlsx`;
      await FileSystem.writeAsStringAsync(path, toBase64(templateFile(activities)), { encoding: 'base64' });
      await Sharing.shareAsync(path, { mimeType: XLSX, UTI: 'org.openxmlformats.spreadsheetml.sheet' });
    } catch (e) { console.warn('[import]', (e as Error)?.message); setErr(t.error); }
  };

  const choose = async () => {
    setErr('');
    const res = await DocumentPicker.getDocumentAsync({ type: [XLSX, 'application/octet-stream'], copyToCacheDirectory: true });
    const f = res.canceled ? null : res.assets[0];
    if (!f) return;
    setParsed(null); setResults(null); setFile(f.name); setReading(true);
    try {
      if ((f.size || 0) > MAX_FILE) throw new SheetError('notExcel');
      const bytes = Platform.OS === 'web' && f.file
        ? new Uint8Array(await f.file.arrayBuffer())
        : fromBase64(await FileSystem.readAsStringAsync(f.uri, { encoding: 'base64' }));
      setParsed(parseFamilies(bytes, activities));
    } catch (e) {
      console.warn('[import]', (e as Error)?.message);
      setErr(e instanceof SheetError ? A.sheetError[e.key] : t.error);
    } finally {
      if (Platform.OS !== 'web') FileSystem.deleteAsync(f.uri, { idempotent: true }).catch(() => {});   // the copy holds personal data
      setReading(false);
    }
  };

  const upload = async (families: ImportFamily[]) => {
    setErr(''); setProgress(0);
    const done: Result[] = [];
    try {
      for (let i = 0; i < families.length; i += PER_CALL) {
        const part = families.slice(i, i + PER_CALL).map((f) => ({ ...f, password: f.password || password }));
        const res = await callFunction<{ families: ImportFamily[] }, { results: Result[] }>('importFamilies', { families: part }, 120000);
        done.push(...res.results);
        setProgress(done.length);
      }
      setParsed(null);
    } catch (e) {
      // The rest can be sent again: families already created are reported as existing.
      console.warn('[import]', (e as { code?: string })?.code, (e as Error)?.message);
      setErr(fill(A.importStopped, { n: done.filter((r) => r.status === 'created').length }));
    } finally {
      setResults(done); setProgress(null);
      track('admin_import', { families: done.filter((r) => r.status === 'created').length });
    }
  };

  const ask = () => {
    const families = parsed?.families || [];
    if (families.some((f) => !f.password) && password.length < PASSWORD_MIN) { setErr(A.importPassword); return; }
    Alert.alert(A.importTitle, fill(A.importAsk, { n: families.length }), [
      { text: t.p.cancel, style: 'cancel' },
      { text: A.upload, onPress: () => upload(families) }
    ]);
  };

  const line = (key: string, text: string) => (
    <Text key={key} style={[{ fontSize: 13, lineHeight: 20, color: C.danger }, sans(lang)]}>{text}</Text>
  );
  const head = (text: string, color: string = C.accent) => <Text style={[{ fontSize: 16, color }, serif(lang)]}>{text}</Text>;
  const note = (text: string) => <Text style={[{ fontSize: 13, lineHeight: 20, color: C.muted }, sans(lang)]}>{text}</Text>;
  const created = results?.filter((r) => r.status === 'created') || [];
  const rest = results?.filter((r) => r.status !== 'created') || [];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TopBar title={A.importTitle} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {!!err && <ErrorBox>{err}</ErrorBox>}
        <View style={u.box}>
          {head(A.step1)}
          {note(A.step1Text)}
          <Btn kind="plain" label={A.getTemplate} onPress={template} />
        </View>
        <View style={u.box}>
          {head(A.step2)}
          <Field label={A.defaultPass} value={password} onChangeText={setPassword} autoCapitalize="none" maxLength={PASSWORD_MAX} />
          {note(A.step2Text)}
          <Btn kind={parsed ? 'plain' : 'main'} label={A.chooseFile} onPress={choose} busy={reading} disabled={progress !== null} />
          {!!file && note(file)}
        </View>

        {parsed && (
          <View style={u.box}>
            {head(fill(A.ready, { f: parsed.families.length, m: parsed.families.reduce((n, f) => n + f.members.length, 0) }), C.okFg)}
            {parsed.families.slice(0, 100).map((f) => (
              <Text key={f.code} style={[{ fontSize: 13, lineHeight: 20, color: C.text }, sans(lang)]}>{f.code} · {f.name} · {count(f.members.length, A.member1, A.membersN)}</Text>
            ))}
            {parsed.problems.length > 0 && (
              <View style={{ gap: 4, borderTopWidth: 1, borderTopColor: C.divider, paddingTop: 12 }}>
                {head(fill(A.problems, { n: new Set(parsed.problems.map((p) => p.code)).size }), C.danger)}
                {note(A.problemsText)}
                {parsed.problems.slice(0, 100).map((p, i) => line(String(i), `${fill(A.row, { n: p.row })} · ${p.code || '—'} · ${A.problem[p.key]}${p.value ? `: ${p.value}` : ''}`))}
              </View>
            )}
            {parsed.families.length > 0 && (
              <Btn label={progress === null ? fill(A.uploadN, { n: parsed.families.length }) : fill(A.uploading, { n: progress, all: parsed.families.length })} onPress={ask} disabled={progress !== null} />
            )}
          </View>
        )}

        {results && results.length > 0 && (
          <View style={u.box}>
            {head(fill(A.created, { n: created.length }), C.okFg)}
            {rest.map((r, i) => line(String(i), `${r.code} · ${A.importStatus[r.status as keyof typeof A.importStatus]}`))}
            <Btn kind="plain" label={A.directory} onPress={() => navigation.replace('Directory')} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
