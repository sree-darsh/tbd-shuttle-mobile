import { Pressable, StyleSheet, View } from 'react-native';

import type { Trip } from '@/lib/api';
import { formatTime } from '@/lib/dates';
import { useLanguage } from '@/lib/LanguageProvider';
import { getTripStatus } from '@/lib/tripStatus';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './AppText';

const statusColors = { available: 'onPrimary', full: 'full', departed: 'departed' } as const;

type Props = {
  trip: Trip;
  onPress: () => void;
};

export function TripCard({ trip, onPress }: Props) {
  const { language, t } = useLanguage();
  const status = getTripStatus(trip);
  const isAvailable = status === 'available';
  const time = formatTime(new Date(trip.departureTime), language);
  const seats = t.seatsLeftOf(trip.remainingSeats, trip.seatCapacity);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${time}, ${seats}, ${t.tripStatus[status]}`}
      accessibilityState={{ disabled: !isAvailable }}
      disabled={!isAvailable}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        status === 'full' && styles.cardFull,
        status === 'departed' && styles.cardDeparted,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.details}>
        <AppText variant="display" color={isAvailable ? 'text' : 'textMuted'}>
          {time}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {seats}
        </AppText>
      </View>
      <View style={[styles.status, isAvailable && styles.statusAvailable]}>
        <AppText variant="label" color={statusColors[status]}>
          {t.tripStatus[status]}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'center',
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  cardFull: {
    borderColor: colors.full,
    backgroundColor: colors.fullSoft,
  },
  cardDeparted: {
    borderColor: colors.departed,
    backgroundColor: colors.departedSoft,
  },
  cardPressed: {
    borderColor: colors.primary,
    backgroundColor: colors.tint,
  },
  details: {
    flexGrow: 1,
    flexShrink: 1,
    gap: spacing.xs,
  },
  status: {
    flexShrink: 1,
    paddingVertical: spacing.sm,
  },
  statusAvailable: {
    paddingHorizontal: spacing.xl,
    borderRadius: radii.control,
    backgroundColor: colors.primary,
  },
});
