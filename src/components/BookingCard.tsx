import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { BookingDetails } from '@/lib/api';
import { useCancellation } from '@/lib/CancellationsProvider';
import { formatDay, formatTime } from '@/lib/dates';
import { formatSeats } from '@/lib/seats';
import { DEPARTED_CANCEL_REASON, hasDeparted } from '@/lib/tripStatus';
import { colors, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { RouteStops } from './RouteStops';

type Status = 'confirmed' | 'cancelled' | 'departed';

const statusLabels = { confirmed: 'Confirmed', cancelled: 'Cancelled', departed: 'Departed' };
const statusColors = { confirmed: 'primary', cancelled: 'textMuted', departed: 'departed' } as const;

export function BookingCard({ booking }: { booking: BookingDetails }) {
  const { isCancelled, error, cancel } = useCancellation(booking);
  const [isConfirming, setIsConfirming] = useState(false);
  const departure = new Date(booking.trip.departureTime);
  const status: Status = isCancelled
    ? 'cancelled'
    : hasDeparted(booking.trip)
      ? 'departed'
      : 'confirmed';
  const close = () => setIsConfirming(false);

  return (
    <View
      style={[
        styles.card,
        status === 'departed' && styles.departed,
        status === 'cancelled' && styles.cancelled,
      ]}
    >
      <View style={styles.row}>
        <RouteStops origin={booking.route.origin} destination={booking.route.destination} />
        <View style={styles.departure}>
          <AppText variant="display" color={isCancelled ? 'textMuted' : 'text'}>
            {formatTime(departure)}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {formatDay(departure)}
          </AppText>
        </View>
      </View>
      <View style={styles.row}>
        <AppText variant="bodyStrong" style={styles.pilgrim}>
          {formatSeats(booking.seats)} for {booking.name}
        </AppText>
        <AppText accessibilityLiveRegion="polite" variant="label" color={statusColors[status]}>
          {statusLabels[status]}
        </AppText>
      </View>
      <AppText variant="caption" color="textMuted">
        Booking ID: {booking.id}
      </AppText>
      {error && status === 'confirmed' ? (
        <AppText accessibilityRole="alert" color="error">
          {error}
        </AppText>
      ) : null}
      {status === 'departed' ? <AppText variant="caption">{DEPARTED_CANCEL_REASON}</AppText> : null}
      {status === 'confirmed' ? (
        <>
          <Button
            variant="danger"
            label="Cancel booking"
            accessibilityLabel={`Cancel booking ${booking.id}`}
            onPress={() => setIsConfirming(true)}
          />
          <Dialog title="Cancel this booking?" visible={isConfirming} onClose={close}>
            <AppText>
              {formatSeats(booking.seats)} from {booking.route.origin} to{' '}
              {booking.route.destination} on {formatDay(departure)} at {formatTime(departure)}. You
              cannot undo this.
            </AppText>
            <Button
              variant="danger"
              label="Yes, cancel it"
              onPress={() => {
                close();
                void cancel();
              }}
            />
            <Button label="Keep booking" onPress={close} />
          </Dialog>
        </>
      ) : null}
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
  cancelled: {
    backgroundColor: colors.cancelledSoft,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  pilgrim: {
    flexShrink: 1,
  },
  departure: {
    alignItems: 'flex-end',
  },
});
