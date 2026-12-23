import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLanguage } from '@/lib/LanguageProvider';
import { returnToTrips } from '@/lib/selection';
import { colors, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

const icons = {
  trips: { ios: 'bus.fill', android: 'directions_bus', web: 'directions_bus' },
  bookings: { ios: 'ticket.fill', android: 'confirmation_number', web: 'confirmation_number' },
} as const satisfies Record<string, IconName>;

type Props = {
  current: keyof typeof icons;
};

/** Switches between the app's main screens. Goes in the `footer` of `Screen`. */
export function TabBar({ current }: Props) {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: insets.bottom }]}>
      <Tab
        icon={icons.trips}
        label={t.bookATrip}
        selected={current === 'trips'}
        onPress={returnToTrips}
      />
      <Tab
        icon={icons.bookings}
        label={t.myBookings}
        selected={current === 'bookings'}
        onPress={() => router.push('/bookings')}
      />
    </View>
  );
}

type TabProps = {
  icon: IconName;
  label: string;
  selected: boolean;
  onPress: () => void;
};

function Tab({ icon, label, selected, onPress }: TabProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      // Android and web draw the icon as text, which would otherwise be read out too.
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={selected ? undefined : onPress}
      style={styles.tab}
    >
      {({ pressed }) => (
        <>
          <View style={[styles.icon, (selected || pressed) && styles.iconActive]}>
            <Icon name={icon} color={selected ? 'primary' : 'textMuted'} />
          </View>
          <AppText
            variant="label"
            color={selected ? 'primary' : 'textMuted'}
            // Android's largest setting. iOS goes further, which would leave little of the page.
            maxFontSizeMultiplier={2}
            style={styles.label}
          >
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tab: {
    flex: 1,
    minHeight: touchTarget,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  icon: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.lg,
    borderRadius: 16,
  },
  iconActive: {
    backgroundColor: colors.tint,
  },
  label: {
    maxWidth: '100%',
    textAlign: 'center',
  },
});
