import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radii, spacing } from '@/theme';

type Props = {
  /** Shown on the blue area above the sheet, which is a thin strip without it. */
  hero?: ReactNode;
  /** Stays at the bottom, below the part that scrolls. */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Page layout: a blue hero that continues the header, with a white sheet over it. They scroll
 * together, because with large text the hero alone can fill the screen.
 */
export function Screen({ hero, footer, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={styles.body}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          // Bouncing would show the blue background below the sheet.
          bounces={false}
          contentContainerStyle={styles.page}
        >
          <LinearGradient colors={[colors.heroStart, colors.heroEnd]} style={styles.hero}>
            {hero}
          </LinearGradient>
          <View style={[styles.sheet, { paddingBottom: footer ? 0 : insets.bottom }]}>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    // Shows behind the sheet's round corners, where the gradient ends.
    backgroundColor: colors.heroEnd,
  },
  body: {
    flex: 1,
  },
  page: {
    flexGrow: 1,
  },
  hero: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  sheet: {
    flexGrow: 1,
    overflow: 'hidden',
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: colors.surface,
  },
});
