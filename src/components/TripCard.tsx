import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Trip } from '@/lib/api';
import { formatTime } from '@/lib/dates';
import { getTripStatus } from '@/lib/tripStatus';
import { colors } from '@/theme/colors';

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
        <Text style={[styles.time, !isAvailable && styles.muted]}>{time}</Text>
        <Text style={styles.muted}>{seats}</Text>
      </View>
      <Text style={[styles.status, !isAvailable && styles.muted]}>{statusLabels[status]}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  cardUnavailable: {
    backgroundColor: colors.surfaceMuted,
  },
  cardPressed: {
    borderColor: colors.primary,
  },
  details: {
    flex: 1,
    gap: 4,
  },
  time: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
  },
  muted: {
    color: colors.textMuted,
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
});
