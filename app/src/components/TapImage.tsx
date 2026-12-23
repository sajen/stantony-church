// A picture that opens full size in a pop-up when tapped.
// Close with the X button, a tap anywhere, or the Android back button.
import React, { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from './AppText';
import { Image, type ImageProps } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { RoundButton } from './ui';
import { C, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';
import { useToast } from '../state/ToastProvider';
import { saveImage } from '../utils/saveImage';
import { track } from '../utils/analytics';

type Props = Omit<ImageProps, 'source'> & {
  source: ImageProps['source'];
  fullSource?: ImageProps['source'];   // bigger / uncropped version for the pop-up
  caption?: string;
  downloadable?: boolean;              // church and event pictures only, never people's photos
  containerStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;          // drawn over the thumbnail (gradient, title)
};

export function TapImage({ source, fullSource, caption, downloadable = false, containerStyle, children, ...image }: Props) {
  const { t, lang } = useSettings();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const close = () => setOpen(false);

  const download = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await saveImage((fullSource ?? source) as Parameters<typeof saveImage>[0]);
      track('image_download');
      close();   // the toast is drawn behind the pop-up
      if (res !== 'shared') toast(res === 'saved' ? t.savedImg : t.saveDenied);
    } catch (e) {
      console.warn('[download]', (e as Error)?.message);
      close();
      toast(t.error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="imagebutton"
        accessibilityLabel={caption ? `${caption}. ${t.viewImage}` : t.viewImage}
        style={containerStyle}
      >
        <Image source={source} {...image} />
        {children}
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
        <Pressable
          onPress={close}
          accessible={false}
          style={[s.backdrop, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 20 }]}
        >
          <Image source={fullSource ?? source} style={s.full} contentFit="contain" accessibilityLabel={caption} />
          {!!caption && <Text style={[s.caption, sans(lang, 700)]}>{caption}</Text>}
        </Pressable>
        <View style={{ position: 'absolute', top: insets.top + 10, right: 16, flexDirection: 'row', gap: 12 }}>
          {downloadable && (
            <RoundButton label={t.download} bg={C.bgTranslucent} onPress={download}>
              {saving ? <ActivityIndicator color={C.accent} /> : <Icon name="download" size={22} color={C.accent} />}
            </RoundButton>
          )}
          <RoundButton label={t.close} bg={C.bgTranslucent} onPress={close}>
            <Icon name="close" size={22} color={C.accent} />
          </RoundButton>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: C.viewerBackdrop, paddingHorizontal: 12 },
  full: { flex: 1, width: '100%' },
  caption: { color: C.onDark, fontSize: 15, lineHeight: 23, textAlign: 'center', marginTop: 14 }
});
