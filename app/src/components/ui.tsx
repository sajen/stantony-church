// Small shared building blocks used across screens.
import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from './AppText';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from './Icon';
import { C, cardBorder, serif } from '../theme';
import { useSettings } from '../state/SettingsProvider';

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { lang } = useSettings();
  return (
    <View style={style}>
      <Text style={[{ fontSize: 18, color: C.text, marginBottom: 10 }, serif(lang)]}>{children}</Text>
    </View>
  );
}

export function RoundButton({ onPress, children, bg = C.segment, size = 44, label }: {
  onPress: () => void; children: React.ReactNode; bg?: string; size?: number; label: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.75 : 1 }]}
    >
      {children}
    </Pressable>
  );
}

/** Top bar for pushed screens: back button, optional title and right-side action. */
export function TopBar({ title, right, border = true, bg = C.bg }: { title?: string; right?: React.ReactNode; border?: boolean; bg?: string }) {
  const nav = useNavigation();
  const insets = useSafeAreaInsets();
  const { lang } = useSettings();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8, backgroundColor: bg }, border && { borderBottomWidth: 1, borderBottomColor: C.border }]}>
      <RoundButton label="Back" onPress={() => nav.goBack()}>
        <Icon name="back" size={20} color={C.text} />
      </RoundButton>
      <Text numberOfLines={1} style={[{ flex: 1, fontSize: 19, color: C.text }, serif(lang)]}>{title || ''}</Text>
      {right}
    </View>
  );
}

export const styles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 18, ...cardBorder },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingBottom: 10 }
});
