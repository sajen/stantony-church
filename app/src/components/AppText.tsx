// Text and TextInput for the whole app: every font size moves by the "App text size" setting
// (`textDelta`, in points; line heights follow). Use these instead of the react-native ones.
// `fixed` keeps a size as written (prayer text, which has its own size setting).
import React, { forwardRef } from 'react';
import {
  StyleSheet, Text as RNText, TextInput as RNTextInput,
  type StyleProp, type TextInputProps, type TextProps, type TextStyle
} from 'react-native';
import { useSettings } from '../state/SettingsProvider';

function scale(style: StyleProp<TextStyle>, d: number): StyleProp<TextStyle> {
  if (!d) return style;
  const f = StyleSheet.flatten(style);
  // No size of its own: a nested Text takes its parent's size, which is already scaled.
  if (!f || typeof f.fontSize !== 'number') return style;
  const size = Math.max(8, f.fontSize + d);
  const extra: TextStyle = { fontSize: size };
  if (typeof f.lineHeight === 'number') extra.lineHeight = Math.round(f.lineHeight * (size / f.fontSize));
  return [style, extra];
}

export const Text = forwardRef<RNText, TextProps & { fixed?: boolean }>(function Text({ fixed, style, ...rest }, ref) {
  const { textDelta } = useSettings();
  return <RNText ref={ref} style={fixed ? style : scale(style, textDelta)} {...rest} />;
});

export const TextInput = forwardRef<RNTextInput, TextInputProps>(function TextInput({ style, ...rest }, ref) {
  const { textDelta } = useSettings();
  return <RNTextInput ref={ref} style={scale(style, textDelta)} {...rest} />;
});
