// Private photos of families and members: shown in the app only, with no download button.
// Screens that use these must also call usePreventScreenCapture().
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, View, type StyleProp, type ImageStyle } from 'react-native';
import { Text } from './AppText';
import { Image } from 'expo-image';
import { Icon } from './Icon';
import { Label } from './formFields';
import { TapImage } from './TapImage';
import { C, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { pickPhoto, useFamilyPhoto, type PhotoSource } from '../firebase/photos';

/** A saved photo; tap to see it full size. Shows `fallback` when there is none (or while loading). */
export function FamilyPhoto({ path, version, caption, style, fallback = null }: {
  path: string; version: number; caption: string; style: StyleProp<ImageStyle>; fallback?: React.ReactNode;
}) {
  const uri = useFamilyPhoto(path, version);
  if (!uri) return <>{fallback}</>;
  return <TapImage source={{ uri }} cachePolicy="memory" caption={caption} style={style} contentFit="cover" />;
}

/** Editor input for one optional photo. `picked`: a new local file, null = removed, undefined = unchanged. */
type PhotoFieldProps = Parameters<typeof PhotoFieldInner>[0];

/** On the website only church pictures (publicUrl set) can be edited; family photos are not shown there. */
export function PhotoField(props: PhotoFieldProps) {
  if (Platform.OS === 'web' && props.publicUrl === undefined) return null;
  return <PhotoFieldInner {...props} />;
}

function PhotoFieldInner({ label, path, version, picked, onChange, aspect, publicUrl, maxSide }: {
  label: string; path: string; version: number; picked: string | null | undefined;
  onChange: (uri: string | null) => void; aspect: [number, number];
  publicUrl?: string | null;   // set for church pictures, which are not private
  maxSide?: number;
}) {
  const { t, lang } = useSettings();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const own = useFamilyPhoto(picked === undefined && publicUrl === undefined ? path : '', version);
  const saved = publicUrl === undefined ? own : publicUrl;
  const uri = picked === undefined ? saved : picked;
  const has = picked === undefined ? !!path : !!picked;

  const choose = async (source: PhotoSource) => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await pickPhoto(source, aspect, maxSide);
      if (res === 'denied') toast(t.p.cameraDenied);
      else if (res) onChange(res);
    } catch (e) {
      console.warn('[photo]', (e as Error)?.message);
      toast(t.error);
    } finally {
      setBusy(false);
    }
  };

  const remove = () => Alert.alert(t.p.removePhoto, t.p.removePhotoAsk, [
    { text: t.p.cancel, style: 'cancel' },
    { text: t.p.remove, style: 'destructive', onPress: () => onChange(null) }
  ]);

  const button = (text: string, onPress: () => void, color: string = C.accent) => (
    <Pressable key={text} onPress={onPress} disabled={busy} accessibilityRole="button" style={s.btn}>
      <Text style={[{ fontSize: 13, color }, sans(lang, 700)]}>{text}</Text>
    </Pressable>
  );

  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={[s.frame, { width: 84 * (aspect[0] / aspect[1]) }]}>
          {busy ? <ActivityIndicator color={C.accent} />
            : uri ? <Image source={{ uri }} cachePolicy="memory" style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={label} />
              : has ? <ActivityIndicator color={C.accent} /> : <Icon name="person" size={30} color={C.faint} />}
        </View>
        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {button(t.p.takePhoto, () => choose('camera'))}
          {button(t.p.choosePhoto, () => choose('library'))}
          {has && button(t.p.remove, remove, C.danger)}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  frame: { height: 84, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.inputBg, alignItems: 'center', justifyContent: 'center' },
  btn: { minHeight: 44, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: C.borderInput, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }
});
