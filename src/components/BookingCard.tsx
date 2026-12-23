import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { BookingDetails } from '@/lib/api';
import { useCancellation } from '@/lib/CancellationsProvider';
import { formatDay, formatTime } from '@/lib/dates';
import { useLanguage } from '@/lib/LanguageProvider';
import { hasDeparted } from '@/lib/tripStatus';
import { colors, radii, spacing } from '@/theme';

import { AlertText } from './AlertText';
import { AppText } from './AppText';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { RouteStops } from './RouteStops';

type Status = 'confirmed' | 'cancelled' | 'departed';

const statusColors = { confirmed: 'primary', cancelled: 'textMuted', departed: 'departed' } as const;

export function BookingCard({ booking }: { booking: BookingDetails }) {
  const { language, t } = useLanguage();
  const { isCancelled, error, cancel } = useCancellation(booking);
  const [isConfirming, setIsConfirming] = useState(false);
  const departure = new Date(booking.trip.departureTime);
  const day = formatDay(departure, language);
  const time = formatTime(departure, language);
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
            {time}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {day}
          </AppText>
        </View>
      </View>
      <View style={styles.row}>
        <AppText variant="bodyStrong" style={styles.pilgrim}>
          {t.seatsFor(booking.seats, booking.name)}
        </AppText>
        <AppText accessibilityLiveRegion="polite" variant="label" color={statusColors[status]}>
          {t.bookingStatus[status]}
        </AppText>
      </View>
      <AppText variant="caption" color="textMuted">
        {t.bookingId(booking.id)}
      </AppText>
      {error && status === 'confirmed' ? (
        <AlertText color="error">{error}</AlertText>
      ) : null}
      {status === 'departed' ? (
        <AppText variant="caption">{t.rejections.bookingDeparted}</AppText>
      ) : null}
      {status === 'confirmed' ? (
        <>
          <Button
            variant="danger"
            label={t.cancelBooking}
            accessibilityLabel={t.cancelBookingWithId(booking.id)}
            onPress={() => setIsConfirming(true)}
          />
          <Dialog title={t.cancelQuestion} visible={isConfirming} onClose={close}>
            <AppText>
              {t.cancelDetails(
                booking.seats,
                t.routeName(t.place(booking.route.origin), t.place(booking.route.destination)),
                day,
                time
              )}
            </AppText>
            <Button
              variant="danger"
              label={t.confirmCancel}
              onPress={() => {
                close();
                void cancel();
              }}
            />
            <Button label={t.keepBooking} onPress={close} />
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
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  pilgrim: {
    flexShrink: 1,
  },
  departure: {
    flexShrink: 1,
    alignItems: 'flex-end',
  },
});
