import { router } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLanguage } from '@/lib/LanguageProvider';
import { returnToTrips } from '@/lib/selection';
import { colors, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';

const ICON_SIZE = 24;

const icons = {
  trips: { ios: 'bus.fill', android: 'directions_bus', web: 'directions_bus' },
  bookings: { ios: 'ticket.fill', android: 'confirmation_number', web: 'confirmation_number' },
} as const satisfies Record<string, SymbolViewProps['name']>;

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
  icon: SymbolViewProps['name'];
  label: string;
  selected: boolean;
  onPress: () => void;
};

function Tab({ icon, label, selected, onPress }: TabProps) {
  const { fontScale } = useWindowDimensions();
  // On Android the icon is text, which grows with the phone's text size but its box does not.
  const iconSize = Platform.OS === 'android' ? ICON_SIZE / fontScale : ICON_SIZE;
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
            <SymbolView
              name={icon}
              size={iconSize}
              style={styles.symbol}
              tintColor={selected ? colors.primary : colors.textMuted}
            />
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
  symbol: {
    width: ICON_SIZE,
    height: ICON_SIZE,
  },
  iconActive: {
    backgroundColor: colors.tint,
  },
  label: {
    maxWidth: '100%',
    textAlign: 'center',
  },
});
