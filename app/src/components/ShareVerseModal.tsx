// Bottom sheet: verse rendered as a square card → share (WhatsApp etc.) or save to photos.
import { sheetFrame } from '../web/layout';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './AppText';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { C, latin, sans, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { SHARE_BACKGROUNDS, randomShareBackground } from '../images';
import { track } from '../utils/analytics';
import { useToast } from '../state/ToastProvider';
import { downloadBlob } from '../utils/download';

export function ShareVerseModal({ visible, onClose, verse }: { visible: boolean; onClose: () => void; verse: { text: string; ref: string } }) {
  const { t, lang } = useSettings();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const cardRef = useRef<View>(null);
  const [busy, setBusy] = useState<'share' | 'save' | null>(null);

  // A new church photo each time the sheet opens.
  const [bg, setBg] = useState(() => randomShareBackground(-1));
  const [loadedBg, setLoadedBg] = useState<number | null>(null);
  const waiting = loadedBg !== bg;   // don't capture before the photo is drawn
  useEffect(() => {
    if (visible) return;
    setLoadedBg(null);
    setBg(randomShareBackground);
  }, [visible]);

  const capture = () => captureRef(cardRef, { format: 'png', quality: 1, result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile' });

  /** Website: the phone's share sheet where the browser offers one (iPhone Safari), else a download. */
  const webShare = async (share: boolean) => {
    const blob = await (await fetch(await capture())).blob();
    const file = new File([blob], 'st-antony-verse.png', { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (share && nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file] }); } catch { return; }   // closed by the user
    } else downloadBlob(blob, file.name);
    track('verse_share');
    onClose();
  };

  const doShare = async () => {
    setBusy('share');
    try {
      if (Platform.OS === 'web') { await webShare(true); return; }
      const uri = await capture();
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t.shareVerse, UTI: 'public.png' });
      track('verse_share');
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
      if (Platform.OS === 'web') { await webShare(false); return; }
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
            <View style={s.card}>
              {/* React Native's Image, not expo-image: view-shot can capture it reliably. */}
              <Image key={bg} source={SHARE_BACKGROUNDS[bg]} onLoadEnd={() => setLoadedBg(bg)} fadeDuration={0} resizeMode="cover" style={s.photo} />
              {/* The wrapper makes the gradient cover the card's padding too. */}
              <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1 1">
                  <Defs>
                    <LinearGradient id="verseShade" x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0" stopColor={C.scrim} stopOpacity="0.15" />
                      <Stop offset="0.55" stopColor={C.scrim} stopOpacity="0.72" />
                      <Stop offset="1" stopColor={C.scrim} stopOpacity="0.92" />
                    </LinearGradient>
                  </Defs>
                  <Rect x="0" y="0" width="1" height="1" fill="url(#verseShade)" />
                </Svg>
              </View>
              <View pointerEvents="none" style={s.frame} />
              <Text style={[{ fontSize: 46, lineHeight: 40, color: C.goldLight }, latin(700)]}>“</Text>
              <Text style={[{ fontSize: 16, lineHeight: 26, color: C.onDark, marginBottom: 10, flexShrink: 1 }, s.shadow, serif(lang, 600)]} adjustsFontSizeToFit minimumFontScale={0.7}>{verse.text}</Text>
              <Text style={[{ fontSize: 12.5, color: C.goldLight }, sans(lang, 800)]}>{verse.ref}</Text>
              <Text style={[{ fontSize: 10.5, color: C.onDarkFaint, marginTop: 4 }, sans(lang)]}>{t.appName}</Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <Pressable onPress={doShare} disabled={!!busy || waiting} style={[s.btn, { backgroundColor: C.accent }]}>
              {busy === 'share' ? <ActivityIndicator color={C.onDark} /> : <Text style={[{ fontSize: 13.5, color: C.onDark }, sans(lang, 800)]}>{t.shareWa}</Text>}
            </Pressable>
            <Pressable onPress={doSave} disabled={!!busy || waiting} style={[s.btn, { backgroundColor: C.card, borderWidth: 1, borderColor: C.border }]}>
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
  sheet: { ...sheetFrame, backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 14, paddingHorizontal: 20 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.track, alignSelf: 'center', marginBottom: 14 },
  card: { width: 290, height: 290, paddingVertical: 26, paddingHorizontal: 24, borderRadius: 20, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: C.accent },
  photo: { position: 'absolute', top: 0, left: 0, width: 290, height: 290 },
  frame: { ...StyleSheet.absoluteFillObject, margin: 8, borderRadius: 14, borderWidth: 1, borderColor: C.goldLine },
  shadow: { textShadowColor: C.backdrop, textShadowRadius: 6, textShadowOffset: { width: 0, height: 1 } },
  btn: { flex: 1, minHeight: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 }
});
