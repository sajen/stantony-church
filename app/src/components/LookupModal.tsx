// Admin: enter a family code → open its profile, or start a new one.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useAuth } from '../firebase/AuthProvider';
import { fetchFamily } from '../firebase/families';
import { normalizeCode } from '../firebase/authHelpers';
import { useToast } from '../state/ToastProvider';
import { ErrorBox } from './formFields';
import { IMG } from '../images';
import { useStorageUrl } from '../firebase/useStorageUrl';
import { useChurchData } from '../firebase/ChurchDataProvider';

export type LookupMode = 'create' | 'update' | 'search';

export function LookupModal({ mode, onClose }: { mode: LookupMode | null; onClose: () => void }) {
  const { t, lang } = useSettings();
  const { adminName, signOut } = useAuth();
  const nav = useNavigation();
  const toast = useToast();
  const { config } = useChurchData();
  const priestUrl = useStorageUrl(config?.priest?.photoPath);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { if (mode) { setCode(''); setErr(''); setBusy(false); } }, [mode]);

  const title = mode === 'create' ? t.p.lookupCreate : mode === 'search' ? t.p.searchFamily : t.p.lookupUpdate;

  const go = async () => {
    const c = normalizeCode(code);
    if (!c || busy) return;
    setBusy(true); setErr('');
    try {
      const fam = await fetchFamily(c);
      onClose();
      if (fam) {
        nav.navigate('Profile', { code: c });
      } else {
        // Not found: start a new profile with this code (same as the UI prototype).
        toast(t.p.notFound);
        nav.navigate('Editor', { code: c, isNew: true });
      }
    } catch {
      setErr(t.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={!!mode} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <Pressable style={s.backdrop} onPress={onClose}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <Text style={[{ fontSize: 20, color: C.text, lineHeight: 26 }, serif(lang)]}>{title}</Text>
            <Text style={[{ fontSize: 13, color: C.muted, marginTop: 6, lineHeight: 19 }, sans(lang)]}>{t.p.lookupSub}</Text>
            <Text style={[{ fontSize: 12.5, color: C.textMid, marginTop: 16 }, sans(lang, 700)]}>{t.p.familyCode}</Text>
            <TextInput
              value={code}
              onChangeText={(v) => { setCode(v.toUpperCase()); setErr(''); }}
              placeholder="SAC-0142"
              placeholderTextColor={C.faint}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
              onSubmitEditing={go}
              returnKeyType="go"
              style={s.input}
            />
            {!!err && <View style={{ marginTop: 10 }}><ErrorBox>{err}</ErrorBox></View>}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <Pressable onPress={onClose} style={[s.btn, { backgroundColor: C.card, borderWidth: 1, borderColor: C.borderInput }]}>
                <Text style={[{ fontSize: 14, color: C.text }, sans(lang, 800)]}>{t.p.cancel}</Text>
              </Pressable>
              <Pressable onPress={go} style={[s.btn, { backgroundColor: C.accent }]}>
                {busy ? <ActivityIndicator color={C.onDark} /> : <Text style={[{ fontSize: 14, color: C.onDark }, sans(lang, 800)]}>{t.p.cont}</Text>}
              </Pressable>
            </View>
            {mode === 'search' && (
              <View style={s.adminRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                  <Image source={priestUrl ? { uri: priestUrl } : IMG.priest} style={{ width: 32, height: 32, borderRadius: 16 }} contentFit="cover" />
                  <View style={s.badge}><Text numberOfLines={1} style={[{ fontSize: 10.5, color: C.goldLight, letterSpacing: 0.8 }, latin(800)]}>{t.p.admin} · {adminName || ''}</Text></View>
                </View>
                <Pressable
                  onPress={async () => { onClose(); await signOut(); toast(t.p.signedOut); }}
                  style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}
                >
                  <Text style={[{ fontSize: 13, color: C.danger }, sans(lang, 800)]}>{t.p.adminSignOut}</Text>
                </Pressable>
              </View>
            )}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: C.backdrop, justifyContent: 'center', padding: 24 },
  sheet: { backgroundColor: C.bg, borderRadius: 24, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 18 },
  input: { marginTop: 6, height: 52, borderRadius: 14, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.card, paddingHorizontal: 16, fontSize: 17, letterSpacing: 1, color: C.text, ...latin(700) },
  btn: { flex: 1, minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  adminRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: C.border },
  badge: { backgroundColor: C.dark, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, flexShrink: 1 }
});
