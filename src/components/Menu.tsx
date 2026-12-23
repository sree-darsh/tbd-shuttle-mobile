import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { returnToTrips } from '@/lib/selection';
import { colors, radii, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';

type Props = {
  current: 'trips' | 'bookings';
};

/** Switches between the app's main screens. Goes at the top of the blue hero. */
export function Menu({ current }: Props) {
  return (
    <View accessibilityRole="tablist" style={styles.menu}>
      <MenuItem
        label="Book a trip"
        selected={current === 'trips'}
        onPress={returnToTrips}
      />
      <MenuItem
        label="My bookings"
        selected={current === 'bookings'}
        onPress={() => router.push('/bookings')}
      />
    </View>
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
      style={[styles.item, selected && styles.selected]}
    >
      <AppText variant="label" color={selected ? 'primary' : 'onPrimary'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  menu: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.onPrimaryBorder,
    borderRadius: radii.control,
    overflow: 'hidden',
  },
  item: {
    flex: 1,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: {
    backgroundColor: colors.surface,
  },
});
