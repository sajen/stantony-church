// Admin, family editor: set a new password for the family. All its phones are signed out.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';
import { Text } from './AppText';
import { Chips, ErrorBox, Field } from './formFields';
import { C, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { resetFamilyPassword, SaveError } from '../firebase/families';
import { loadDefaultPassword, saveDefaultPassword } from '../firebase/session';
import { track } from '../utils/analytics';
import { fill } from '../i18n';

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;

export function PasswordReset({ code }: { code: string }) {
  const { t, lang } = useSettings();
  const P = t.p;
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { loadDefaultPassword().then((d) => { if (d) setPassword((p) => p || d); }); }, []);

  const reset = async () => {
    setBusy(true); setErr('');
    try {
      await resetFamilyPassword(code, password);
      if (remember) await saveDefaultPassword(password).catch(() => {});
      track('admin_password_reset');
      toast(P.resetDone);
    } catch (e) {
      setErr(e instanceof SaveError ? P[e.key] : P.errSave);
    } finally {
      setBusy(false);
    }
  };

  const ask = () => {
    if (busy) return;
    if (password.length < PASSWORD_MIN) { setErr(P.errPassword); return; }
    Alert.alert(P.resetPass, fill(P.resetAsk, { code }), [
      { text: P.cancel, style: 'cancel' },
      { text: P.resetPass, style: 'destructive', onPress: reset }
    ]);
  };

  return (
    <View style={{ backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.border, padding: 16, gap: 14 }}>
      <Text style={[{ fontSize: 16, color: C.accent }, serif(lang)]}>{P.resetPass}</Text>
      <Text style={[{ fontSize: 12, lineHeight: 18, color: C.muted }, sans(lang)]}>{P.resetNote}</Text>
      {!!err && <ErrorBox>{err}</ErrorBox>}
      <Field label={P.newPass} value={password} onChangeText={(v) => { setPassword(v); setErr(''); }} autoCapitalize="none" maxLength={PASSWORD_MAX} />
      <Chips<boolean> label={P.rememberPass} value={remember} onChange={setRemember} options={[[true, P.yes], [false, P.no]]} />
      <Pressable onPress={ask} disabled={busy} accessibilityRole="button" style={{ minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: C.danger, alignItems: 'center', justifyContent: 'center' }}>
        {busy ? <ActivityIndicator color={C.danger} /> : <Text style={[{ fontSize: 14, color: C.danger }, sans(lang, 800)]}>{P.resetPass}</Text>}
      </Pressable>
    </View>
  );
}
