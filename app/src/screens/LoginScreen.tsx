import React, { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/AppText';
import { TopBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { ErrorBox, Field } from '../components/formFields';
import { C, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { useAuth } from '../firebase/AuthProvider';
import { normalizeCode } from '../firebase/authHelpers';
import type { RootScreenProps } from '../navigation/types';
import { useWide } from '../web/layout';

export default function LoginScreen({ navigation, route }: RootScreenProps<'Login'>) {
  const { t, lang } = useSettings();
  const { signIn } = useAuth();
  const wide = useWide();   // laptop website: parish office only
  const toast = useToast();
  const [code, setCode] = useState('');
  const [mobile, setMobile] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    setBusy(true); setErr('');
    const res = await signIn(code, mobile, pass, { adminOnly: wide });
    setBusy(false);
    if (!res.ok) { setErr(t.p[res.error]); return; }
    if (res.role === 'admin') {
      toast(t.p.adminMode);
      navigation.replace('Admin');
    } else {
      toast(t.p.signedIn);
      if (route.params?.next) navigation.replace(route.params.next);
      else navigation.replace('Profile', { code: normalizeCode(code) });
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <TopBar border={false} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 4, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="person" size={30} color={C.goldLight} />
        </View>
        <Text style={[{ fontSize: 26, lineHeight: 34, color: C.text, marginTop: 16 }, serif(lang)]}>{wide ? t.p.adminLogin : t.p.login}</Text>
        <Text style={[{ fontSize: 13.5, lineHeight: 21, color: C.muted, marginTop: 6 }, sans(lang)]}>{wide ? t.p.adminLoginSub : t.p.loginSub}</Text>

        <View style={{ gap: 14, marginTop: 20 }}>
          <Field big label={wide ? t.p.code : t.p.familyCode} value={code} onChangeText={(v) => { setCode(v.toUpperCase()); setErr(''); }} placeholder={wide ? '' : 'SAC-0142'} autoCapitalize="characters" />
          <Field big label={t.p.mobile} value={mobile} onChangeText={(v) => { setMobile(v); setErr(''); }} placeholder="98765 43210" keyboardType="phone-pad" maxLength={15} />
          <Field big label={t.p.password} value={pass} onChangeText={(v) => { setPass(v); setErr(''); }} placeholder="••••••••" secure autoCapitalize="none" />
        </View>

        {!!err && <View style={{ marginTop: 12 }}><ErrorBox>{err}</ErrorBox></View>}

        <Pressable onPress={submit} disabled={busy} style={{ marginTop: 18, minHeight: 54, borderRadius: 16, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', opacity: busy ? 0.8 : 1 }}>
          {busy ? <ActivityIndicator color={C.onDark} /> : <Text style={[{ fontSize: 15, color: C.onDark }, sans(lang, 800)]}>{t.p.signIn}</Text>}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
