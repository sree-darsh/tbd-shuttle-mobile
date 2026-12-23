import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BookingForm } from '@/components/BookingForm';
import { Button } from '@/components/Button';
import { RouteStops } from '@/components/RouteStops';
import { Screen } from '@/components/Screen';
import { EmptyView, ErrorView, LoadingView } from '@/components/StatusViews';
import { useLoad } from '@/hooks/useLoad';
import { useApi, type Booking, type BookingRequest, type Trip } from '@/lib/api';
import { formatDay, formatTime } from '@/lib/dates';
import { useLanguage } from '@/lib/LanguageProvider';
import { moveScreenReaderTo } from '@/lib/screenReader';
import { returnToTrips } from '@/lib/selection';
import { getTripStatus } from '@/lib/tripStatus';
import { colors, radii, spacing } from '@/theme';

type Params = {
  tripId: string;
  routeId: string;
  origin: string;
  destination: string;
  date: string;
};

export function BookingScreen() {
  const { tripId, routeId, origin, destination, date } = useLocalSearchParams<Params>();
  const api = useApi();
  const { t } = useLanguage();
  // Loads the trip again so the form checks against the current seat count.
  const { state, reload } = useLoad(
    useCallback(async () => {
      const trips = await api.getTrips(routeId, date);
      return trips.find((trip) => trip.id === tripId) ?? null;
    }, [api, routeId, date, tripId])
  );

  if (state.status === 'success' && state.data) {
    return <TripBooking trip={state.data} origin={origin} destination={destination} />;
  }
  return (
    <Screen>
      {state.status === 'loading' ? <LoadingView message={t.loadingTrip} /> : null}
      {state.status === 'error' ? <ErrorView error={state.error} onRetry={reload} /> : null}
      {state.status === 'success' ? <EmptyView message={t.tripNotFound} /> : null}
    </Screen>
  );
}

type BookingResult = { booking: Booking; request: BookingRequest };

type TripBookingProps = {
  trip: Trip;
  origin: string;
  destination: string;
};

function TripBooking({ trip, origin, destination }: TripBookingProps) {
  const { language } = useLanguage();
  const [result, setResult] = useState<BookingResult | null>(null);
  const departure = new Date(trip.departureTime);

  return (
    <Screen
      hero={
        <View style={styles.summary}>
          <RouteStops origin={origin} destination={destination} inverted />
          <View style={styles.departure}>
            <AppText variant="display" color="onPrimary">
              {formatTime(departure, language)}
            </AppText>
            <AppText variant="caption" color="onPrimary">
              {formatDay(departure, language)}
            </AppText>
          </View>
        </View>
      }
    >
      <View style={styles.content}>
        {result ? (
          <Confirmation {...result} />
        ) : (
          <BookingArea
            trip={trip}
            onBooked={(booking, request) => setResult({ booking, request })}
          />
        )}
      </View>
    </Screen>
  );
}

type BookingAreaProps = {
  trip: Trip;
  onBooked: (booking: Booking, request: BookingRequest) => void;
};

function BookingArea({ trip, onBooked }: BookingAreaProps) {
  const { t } = useLanguage();
  const status = getTripStatus(trip);
  if (status === 'departed') {
    return <EmptyView message={t.rejections.tripDeparted} />;
  }
  if (status === 'full') {
    return <EmptyView message={t.rejections.tripFull} />;
  }
  return (
    <>
      <View style={styles.panel}>
        <AppText variant="bodyStrong">{t.seatsLeft(trip.remainingSeats)}</AppText>
      </View>
      <BookingForm trip={trip} onBooked={onBooked} />
    </>
  );
}

/** Takes the screen reader's focus when it appears, so the result is read out at once. */
function Confirmation({ booking, request }: BookingResult) {
  const { t } = useLanguage();
  const isEarlierTry =
    booking.name !== request.name ||
    booking.phone !== request.phone ||
    booking.seats !== request.seats;
  const details = [
    t.bookedFor(booking.seats, booking.name),
    t.bookedPhone(booking.phone),
    t.bookingId(booking.id),
  ];
  const panel = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => moveScreenReaderTo(() => panel.current), []);

  return (
    <>
      <View
        ref={panel}
        // One stop for screen readers, so the whole result is read in one go.
        accessible
        accessibilityLabel={[t.bookingConfirmed, ...details, isEarlierTry && t.earlierTry]
          .filter(Boolean)
          .join('. ')}
        style={styles.panel}
      >
        <AppText variant="title">{t.bookingConfirmed}</AppText>
        {details.map((detail) => (
          <AppText key={detail}>{detail}</AppText>
        ))}
        {isEarlierTry ? <AppText variant="bodyStrong">{t.earlierTry}</AppText> : null}
      </View>
      <Button label={t.backToTrips} onPress={returnToTrips} />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    padding: spacing.lg,
    paddingTop: spacing.xl,
    // Leaves room to scroll the submit button clear of the keyboard.
    paddingBottom: spacing.xxl * 2,
  },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  departure: {
    flexShrink: 1,
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  panel: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.tint,
  },
});
