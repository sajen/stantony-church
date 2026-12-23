// Website: on a narrow window (or a phone browser) the app is a phone-width column in the
// middle of the page. On a laptop (useWide) it uses the full window with the laptop layout.
import React from 'react';
import { Platform, View } from 'react-native';
import { C } from '../theme';
import { useWide } from './layout';

export const WEB_MAX_WIDTH = 520;

export function WebFrame({ children }: { children: React.ReactNode }) {
  const wide = useWide();
  if (Platform.OS !== 'web') return <>{children}</>;
  if (wide) return <View style={{ flex: 1, backgroundColor: C.bg }}>{children}</View>;
  return (
    <View style={{ flex: 1, backgroundColor: C.soft, alignItems: 'center' }}>
      <View style={{ flex: 1, width: '100%', maxWidth: WEB_MAX_WIDTH, backgroundColor: C.bg, overflow: 'hidden', borderLeftWidth: 1, borderRightWidth: 1, borderColor: C.border }}>
        {children}
      </View>
    </View>
  );
}
