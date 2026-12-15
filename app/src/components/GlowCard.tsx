import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C } from '../theme';

let gid = 0;

/** Brown card with the soft gold glow in the top-right corner (as in the UI). */
export function GlowCard({ children, style, frame = false, radius = 22, strength = 0.3 }: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  frame?: boolean;        // thin gold inner border (Today / share card)
  radius?: number;
  strength?: number;
}) {
  const id = React.useMemo(() => `glow${++gid}`, []);
  return (
    <View style={[{ backgroundColor: C.accent, borderRadius: radius, overflow: 'hidden' }, style]}>
      {/* The wrapper makes the gradient cover the card's padding too. */}
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id={id} cx="100" cy="0" rx="110" ry="90" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={C.gold} stopOpacity={strength} />
              <Stop offset="0.6" stopColor={C.gold} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100" height="100" fill={`url(#${id})`} />
        </Svg>
      </View>
      {frame && (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { margin: 8, borderRadius: radius - 6, borderWidth: 1, borderColor: C.goldLineSoft }]} />
      )}
      {children}
    </View>
  );
}
