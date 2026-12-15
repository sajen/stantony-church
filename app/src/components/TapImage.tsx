// A picture that opens full size in a pop-up when tapped.
// Close with the X button, a tap anywhere, or the Android back button.
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image, type ImageProps } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { RoundButton } from './ui';
import { C, sans } from '../theme';
import { useSettings } from '../state/SettingsProvider';

type Props = Omit<ImageProps, 'source'> & {
  source: ImageProps['source'];
  fullSource?: ImageProps['source'];   // bigger / uncropped version for the pop-up
  caption?: string;
  containerStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;          // drawn over the thumbnail (gradient, title)
};

export function TapImage({ source, fullSource, caption, containerStyle, children, ...image }: Props) {
  const { t, lang } = useSettings();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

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
        <View style={{ position: 'absolute', top: insets.top + 10, right: 16 }}>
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
