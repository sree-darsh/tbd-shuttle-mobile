import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { pilgrimFacts } from '@/lib/pilgrimFacts';
import { colors, radii, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';

export function FactCard() {
  const [index, setIndex] = useState(() => Math.floor(Math.random() * pilgrimFacts.length));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <AppText accessibilityRole="header" variant="label">
          Did you know?
        </AppText>
        <Pressable
          accessibilityRole="button"
          onPress={() => setIndex((current) => (current + 1) % pilgrimFacts.length)}
          style={styles.next}
        >
          <AppText variant="label" color="action">
            Next fact
          </AppText>
        </Pressable>
      </View>
      <AppText accessibilityLiveRegion="polite">{pilgrimFacts[index]}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.tint,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  next: {
    minHeight: touchTarget,
    justifyContent: 'center',
  },
});
