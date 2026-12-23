import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Text } from '../components/AppText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, latin } from '../theme';

const ToastCtx = createContext<(msg: string) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState('');
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const show = useCallback((m: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMsg(m);
    Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    timer.current = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => setMsg(''));
    }, 1800);
  }, [opacity]);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      {!!msg && (
        <Animated.View pointerEvents="none" style={[styles.wrap, { bottom: insets.bottom + 96, opacity }]}>
          <Text style={styles.text}>{msg}</Text>
        </Animated.View>
      )}
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

const styles = StyleSheet.create({
  wrap: { position: 'absolute', alignSelf: 'center', backgroundColor: C.dark, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 11, maxWidth: '90%' },
  text: { color: C.onDark, fontSize: 13, ...latin(700) }
});
