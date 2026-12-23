import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

type Props = {
  /** Shown on the blue area above the sheet. */
  hero?: ReactNode;
  children: ReactNode;
};

/** Page layout: a blue hero that continues the header, with a white sheet over it. */
export function Screen({ hero, children }: Props) {
  return (
    <View style={styles.screen}>
      {hero ? <View style={styles.hero}>{hero}</View> : null}
      <View style={styles.sheet}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  hero: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  sheet: {
    flex: 1,
    overflow: 'hidden',
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    backgroundColor: colors.surface,
  },
});
