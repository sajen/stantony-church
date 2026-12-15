// Full-size St. Antony splash. Android 12+ only allows a small round picture on the system
// splash, so this starts at that same size and grows to fill the screen, then fades out.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, useWindowDimensions } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { IMG } from '../images';
import { C } from '../theme';

const NATIVE_HEIGHT = 175; // must match expo-splash-screen imageWidth in app.json
const ASPECT = 360 / 800;  // antony.jpg
const GROW_MS = 450;
const HOLD_MS = 900;
const FADE_MS = 300;

export default function SplashOverlay({ appReady, onDone }: { appReady: boolean; onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const h = Math.min(height * 0.88, (width * 0.94) / ASPECT);
  const grow = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const [imageReady, setImageReady] = useState(false);
  const [shown, setShown] = useState(false);

  // Swap the system splash for this one as soon as the picture is drawn.
  useEffect(() => {
    if (!imageReady) return;
    SplashScreen.hideAsync().catch(() => {});
    const anim = Animated.sequence([
      Animated.timing(grow, { toValue: 1, duration: GROW_MS, useNativeDriver: true }),
      Animated.delay(HOLD_MS)
    ]);
    anim.start(({ finished }) => { if (finished) setShown(true); });
    return () => anim.stop();
  }, [imageReady, grow]);

  useEffect(() => {
    if (!shown || !appReady) return;
    Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(() => onDone());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, appReady]);

  const scale = grow.interpolate({ inputRange: [0, 1], outputRange: [NATIVE_HEIGHT / h, 1] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.fill, { opacity }]}>
      <Animated.Image
        source={IMG.antony}
        fadeDuration={0}
        resizeMode="contain"
        onLoadEnd={() => setImageReady(true)}
        style={{ width: h * ASPECT, height: h, transform: [{ scale }] }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { backgroundColor: C.splashBg, alignItems: 'center', justifyContent: 'center', zIndex: 10, elevation: 10 }
});
