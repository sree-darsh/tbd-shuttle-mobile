import { Pressable, StyleSheet, View } from 'react-native';

import type { Trip } from '@/lib/api';
import { formatTime } from '@/lib/dates';
import { getTripStatus } from '@/lib/tripStatus';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './AppText';

const statusLabels = { available: 'Book', full: 'Full', departed: 'Departed' } as const;

type Props = {
  trip: Trip;
  onPress: () => void;
};

export function TripCard({ trip, onPress }: Props) {
  const status = getTripStatus(trip);
  const isAvailable = status === 'available';
  const time = formatTime(new Date(trip.departureTime));
  const seats = `${trip.remainingSeats} of ${trip.seatCapacity} seats left`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${time}, ${seats}, ${statusLabels[status]}`}
      accessibilityState={{ disabled: !isAvailable }}
      disabled={!isAvailable}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        !isAvailable && styles.cardUnavailable,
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
        <AppText variant="label" color={isAvailable ? 'onPrimary' : 'textMuted'}>
          {statusLabels[status]}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  cardUnavailable: {
    borderColor: colors.surfaceMuted,
    backgroundColor: colors.surfaceMuted,
  },
  cardPressed: {
    borderColor: colors.action,
    backgroundColor: colors.tint,
  },
  details: {
    flex: 1,
    gap: spacing.xs,
  },
  status: {
    paddingVertical: spacing.sm,
  },
  statusAvailable: {
    paddingHorizontal: spacing.xl,
    borderRadius: radii.control,
    backgroundColor: colors.action,
  },
});
