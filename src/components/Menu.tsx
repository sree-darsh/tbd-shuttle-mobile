import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/LanguageProvider';
import { returnToTrips } from '@/lib/selection';
import { colors, radii, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';
import { LanguageSwitch } from './LanguageSwitch';

type Props = {
  current: 'trips' | 'bookings';
};

/** Switches between the app's main screens, and between languages. Goes at the top of the blue hero. */
export function Menu({ current }: Props) {
  const { t } = useLanguage();
  return (
    <>
      <LanguageSwitch />
      <View accessibilityRole="tablist" style={styles.menu}>
        <MenuItem label={t.bookATrip} selected={current === 'trips'} onPress={returnToTrips} />
        <MenuItem
          label={t.myBookings}
          selected={current === 'bookings'}
          onPress={() => router.push('/bookings')}
        />
      </View>
    </>
  );
}

type MenuItemProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function MenuItem({ label, selected, onPress }: MenuItemProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      onPress={selected ? undefined : onPress}
      style={({ pressed }) => [
        styles.item,
        selected && styles.selected,
        pressed && !selected && styles.pressed,
      ]}
    >
      <AppText
        variant="label"
        color={selected ? 'primary' : 'onPrimary'}
        style={styles.label}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menu: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: spacing.lg,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
    padding: spacing.xs,
    borderRadius: radii.card,
    backgroundColor: colors.heroTrack,
  },
  item: {
    // Side by side, or one above the other when a label needs more than half the width.
    flexGrow: 1,
    flexShrink: 1,
    minWidth: '50%',
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.control,
  },
  label: {
    maxWidth: '100%',
    textAlign: 'center',
  },
  selected: {
    backgroundColor: colors.surface,
  },
  pressed: {
    backgroundColor: colors.heroTrack,
  },
});
