import { StyleSheet, View } from 'react-native';

import type { BookingDetails } from '@/lib/api';
import { formatDay, formatTime } from '@/lib/dates';
import { formatSeats } from '@/lib/seats';
import { getTripStatus } from '@/lib/tripStatus';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { RouteStops } from './RouteStops';

export function BookingCard({ booking }: { booking: BookingDetails }) {
  const departure = new Date(booking.trip.departureTime);
  const hasDeparted = getTripStatus(booking.trip) === 'departed';

  return (
    <View style={[styles.card, hasDeparted && styles.departed]}>
      <View style={styles.row}>
        <RouteStops origin={booking.route.origin} destination={booking.route.destination} />
        <View style={styles.departure}>
          <AppText variant="display">{formatTime(departure)}</AppText>
          <AppText variant="caption" color="textMuted">
            {formatDay(departure)}
          </AppText>
        </View>
      </View>
      <View style={styles.row}>
        <AppText variant="bodyStrong">
          {formatSeats(booking.seats)} for {booking.name}
        </AppText>
        {hasDeparted ? (
          <AppText variant="label" color="departed">
            Departed
          </AppText>
        ) : null}
      </View>
      <AppText variant="caption" color="textMuted">
        Booking ID: {booking.id}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  departed: {
    borderColor: colors.departed,
    backgroundColor: colors.departedSoft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  departure: {
    alignItems: 'flex-end',
  },
});
