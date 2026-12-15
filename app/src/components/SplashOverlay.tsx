// Full-size St. Antony splash. The system splash can only show a small round picture on
// Android 12+, so it is left plain white and the statue fades in here at its final size.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { C } from '../theme';
import { IMG } from '../images';

const ASPECT = 360 / 800;  // antony.jpg
const FADE_IN_MS = 450;
const HOLD_MS = 900;
const FADE_OUT_MS = 350;

export default function SplashOverlay({ appReady, onDone }: { appReady: boolean; onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const h = Math.min(height * 0.88, (width * 0.94) / ASPECT);
  const picture = useRef(new Animated.Value(0)).current;
  const screen = useRef(new Animated.Value(1)).current;
  const [imageReady, setImageReady] = useState(false);
  const [shown, setShown] = useState(false);

  // Both screens are white, so swapping them is invisible; then the statue fades in.
  useEffect(() => {
    if (!imageReady) return;
    SplashScreen.hideAsync().catch(() => {});
    const anim = Animated.sequence([
      Animated.timing(picture, { toValue: 1, duration: FADE_IN_MS, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.delay(HOLD_MS)
    ]);
    anim.start(({ finished }) => { if (finished) setShown(true); });
    return () => anim.stop();
  }, [imageReady, picture]);

  useEffect(() => {
    if (!shown || !appReady) return;
    Animated.timing(screen, { toValue: 0, duration: FADE_OUT_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => onDone());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, appReady]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.fill, { opacity: screen }]}>
      <Animated.Image
        source={IMG.antony}
        fadeDuration={0}
        resizeMode="contain"
        onLoadEnd={() => setImageReady(true)}
        style={{ width: h * ASPECT, height: h, opacity: picture }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { backgroundColor: C.splashBg, alignItems: 'center', justifyContent: 'center', zIndex: 10, elevation: 10 }
});
