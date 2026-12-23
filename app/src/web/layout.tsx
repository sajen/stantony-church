// Laptop / desktop layout for the website. Phones and the phone-width web app never see it.
import React from 'react';
import { Platform, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

/** Wider than this, the website uses the laptop layout (top menu, columns). */
export const WIDE_MIN = 900;
export const PAGE_MAX = 1140;   // main pages
export const READ_MAX = 820;    // reading and form pages

export function useWide(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= WIDE_MIN;
}

/** Centres a page's content at a comfortable width on laptops; does nothing on phones. */
export function Page({ children, max = PAGE_MAX, style }: { children: React.ReactNode; max?: number; style?: StyleProp<ViewStyle> }) {
  const wide = useWide();
  if (!wide) return <>{children}</>;
  return <View style={[{ width: '100%', maxWidth: max, alignSelf: 'center', paddingHorizontal: 24 }, style]}>{children}</View>;
}

/** Side-by-side columns on laptops, stacked on phones. */
export function Columns({ children, gap = 24, style }: { children: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  const wide = useWide();
  if (!wide) return <>{children}</>;
  return <View style={[{ flexDirection: 'row', alignItems: 'flex-start', gap }, style]}>{children}</View>;
}

export function Col({ children, flex = 1 }: { children: React.ReactNode; flex?: number }) {
  const wide = useWide();
  if (!wide) return <>{children}</>;
  return <View style={{ flex, minWidth: 0 }}>{children}</View>;
}

/** Bottom sheets open over the whole browser window: keep them phone-width in the middle. */
export const sheetFrame: ViewStyle = Platform.OS === 'web' ? { width: '100%', maxWidth: 560, alignSelf: 'center' } : {};
