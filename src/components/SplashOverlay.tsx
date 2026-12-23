import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

import { colors } from '@/theme';

const HOLD_MS = 450;
const DRIVE_MS = 400;
const FADE_MS = 150;

// Same as `imageWidth` in app.json, so the bus does not jump when the native splash hides.
const IMAGE_SIZE = 280;

/** Shows a bus driving off while the first screen loads behind it, then removes itself. */
export function SplashOverlay() {
  const { width } = useWindowDimensions();
  const [isVisible, setIsVisible] = useState(true);
  // Not `useAnimatedValue`: react-native-web does not have it.
  const [drive] = useState(() => new Animated.Value(0));
  const [opacity] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    let isMounted = true;
    const useNativeDriver = Platform.OS !== 'web';

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (!isMounted) {
        return;
      }
      animation = Animated.sequence([
        Animated.delay(HOLD_MS),
        Animated.timing(drive, {
          toValue: reduceMotion ? 0 : 1,
          duration: reduceMotion ? 0 : DRIVE_MS,
          easing: Easing.in(Easing.quad),
          useNativeDriver,
        }),
        Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver }),
      ]);
      animation.start(() => setIsVisible(false));
    });

    return () => {
      isMounted = false;
      animation?.stop();
    };
  }, [drive, opacity]);

  if (!isVisible) {
    return null;
  }
  const translateX = drive.interpolate({
    inputRange: [0, 1],
    outputRange: [0, (width + IMAGE_SIZE) / 2],
  });
  return (
    <Animated.View
      testID="splash"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.overlay, { opacity }]}
    >
      <Animated.Image
        source={require('../../assets/splash-bus.png')}
        style={[styles.bus, { transform: [{ translateX }] }]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.primary,
  },
  bus: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
  },
});
