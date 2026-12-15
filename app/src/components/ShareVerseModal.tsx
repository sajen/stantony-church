// Bottom sheet: verse rendered as a square card → share (WhatsApp etc.) or save to photos.
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlowCard } from './GlowCard';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';

export function ShareVerseModal({ visible, onClose, verse }: { visible: boolean; onClose: () => void; verse: { text: string; ref: string } }) {
  const { t, lang } = useSettings();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const cardRef = useRef<View>(null);
  const [busy, setBusy] = useState<'share' | 'save' | null>(null);

  const capture = () => captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' });

  const doShare = async () => {
    setBusy('share');
    try {
      const uri = await capture();
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t.shareVerse, UTI: 'public.png' });
      onClose();
    } catch (e) {
      console.warn('[share]', (e as Error)?.message);
    } finally {
      setBusy(null);
    }
  };

  const doSave = async () => {
    setBusy('save');
    try {
      const perm = await MediaLibrary.requestPermissionsAsync(true);
      if (!perm.granted) {
        // Android: we don't request gallery read access (Play policy), so fall back to the
        // share sheet, which offers "Save to device" / Files / Drive.
        if (Platform.OS === 'android') { setBusy(null); await doShare(); return; }
        toast(t.saveDenied);
        return;
      }
      const uri = await capture();
      await MediaLibrary.saveToLibraryAsync(uri);
      toast(t.savedImg);
      onClose();
    } catch (e) {
      console.warn('[save]', (e as Error)?.message);
      toast(t.error);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={[s.sheet, { paddingBottom: insets.bottom + 24 }]} onPress={() => {}}>
          <View style={s.handle} />
          <Text style={[{ fontSize: 17, color: C.text, textAlign: 'center' }, serif(lang)]}>{t.shareVerse}</Text>

          <View ref={cardRef} collapsable={false} style={{ alignSelf: 'center', marginTop: 14, backgroundColor: C.bg }}>
            <GlowCard frame radius={20} strength={0.38} style={s.card}>
              <Text style={[{ fontSize: 46, lineHeight: 40, color: C.goldLight }, latin(700)]}>“</Text>
              <Text style={[{ fontSize: 16, lineHeight: 26, color: C.onDark, marginTop: 10, flex: 1 }, serif(lang, 600)]} adjustsFontSizeToFit minimumFontScale={0.7}>{verse.text}</Text>
              <Text style={[{ fontSize: 12.5, color: C.goldLight }, sans(lang, 800)]}>{verse.ref}</Text>
              <Text style={[{ fontSize: 10.5, color: C.onDarkFaint, marginTop: 4 }, sans(lang)]}>{t.appName}</Text>
            </GlowCard>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Pressable onPress={doShare} disabled={!!busy} style={[s.btn, { backgroundColor: C.accent }]}>
              {busy === 'share' ? <ActivityIndicator color={C.onDark} /> : <Text style={[{ fontSize: 13.5, color: C.onDark }, sans(lang, 800)]}>{t.shareWa}</Text>}
            </Pressable>
            <Pressable onPress={doSave} disabled={!!busy} style={[s.btn, { backgroundColor: C.card, borderWidth: 1, borderColor: C.border }]}>
              {busy === 'save' ? <ActivityIndicator color={C.accent} /> : <Text style={[{ fontSize: 13.5, color: C.text }, sans(lang, 800)]}>{t.saveImg}</Text>}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: C.backdrop, justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 14, paddingHorizontal: 20 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.track, alignSelf: 'center', marginBottom: 14 },
  card: { width: 290, height: 290, paddingVertical: 28, paddingHorizontal: 24 },
  btn: { flex: 1, minHeight: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }
});
