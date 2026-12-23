import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BookingForm } from '@/components/BookingForm';
import { Button } from '@/components/Button';
import { EmptyView, ErrorView, LoadingView } from '@/components/StatusViews';
import { useLoad } from '@/hooks/useLoad';
import { useApi, type Booking, type Trip } from '@/lib/api';
import { formatDay, formatTime } from '@/lib/dates';
import { formatSeats } from '@/lib/seats';
import { getTripStatus } from '@/lib/tripStatus';
import { colors } from '@/theme/colors';

type Params = {
  tripId: string;
  routeId: string;
  routeName: string;
  date: string;
};

export function BookingScreen() {
  const { tripId, routeId, routeName, date } = useLocalSearchParams<Params>();
  const api = useApi();
  const [booking, setBooking] = useState<Booking | null>(null);
  // Loads the trip again so the form checks against the current seat count.
  const { state, reload } = useLoad(
    useCallback(async () => {
      const trips = await api.getTrips(routeId, date);
      return trips.find((trip) => trip.id === tripId) ?? null;
    }, [api, routeId, date, tripId])
  );

  if (state.status === 'loading') {
    return <LoadingView message="Loading trip…" />;
  }
  if (state.status === 'error') {
    return <ErrorView error={state.error} onRetry={reload} />;
  }
  const trip = state.data;
  if (!trip) {
    return <EmptyView message="This trip could not be found." />;
  }
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <TripSummary routeName={routeName} trip={trip} />
        {booking ? (
          <Confirmation booking={booking} />
        ) : (
          <BookingArea trip={trip} onBooked={setBooking} />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function TripSummary({ routeName, trip }: { routeName: string; trip: Trip }) {
  const departure = new Date(trip.departureTime);
  return (
    <View style={styles.summary}>
      <Text accessibilityRole="header" style={styles.title}>
        {routeName}
      </Text>
      <Text style={styles.body}>
        {formatDay(departure)}, {formatTime(departure)}
      </Text>
    </View>
  );
}

function BookingArea({ trip, onBooked }: { trip: Trip; onBooked: (booking: Booking) => void }) {
  const status = getTripStatus(trip);
  if (status === 'departed') {
    return <EmptyView message="This trip has already departed." />;
  }
  if (status === 'full') {
    return <EmptyView message="This trip is full." />;
  }
  return (
    <>
      <Text style={styles.body}>{formatSeats(trip.remainingSeats)} left</Text>
      <BookingForm trip={trip} onBooked={onBooked} />
    </>
  );
}

function Confirmation({ booking }: { booking: Booking }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.confirmation}>
      <Text accessibilityRole="header" style={styles.title}>
        Booking confirmed
      </Text>
      <Text style={styles.body}>
        {formatSeats(booking.seats)} booked for {booking.name}
      </Text>
      <Text style={styles.body}>Booking ID: {booking.id}</Text>
      <Button label="Back to trips" onPress={() => router.dismissTo('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    gap: 20,
    padding: 16,
    // Leaves room to scroll the submit button clear of the keyboard.
    paddingBottom: 96,
  },
  summary: {
    gap: 4,
  },
  confirmation: {
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  body: {
    fontSize: 16,
    color: colors.textMuted,
  },
});
