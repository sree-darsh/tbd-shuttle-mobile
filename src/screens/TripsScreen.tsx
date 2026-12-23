import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DateField } from '@/components/DateField';
import { Menu } from '@/components/Menu';
import { RouteCard } from '@/components/RouteCard';
import { Screen } from '@/components/Screen';
import { EmptyView, ErrorView, LoadingView } from '@/components/StatusViews';
import { TripList } from '@/components/TripList';
import { useLoad } from '@/hooks/useLoad';
import { SEEDED_DAYS, useApi, type Route } from '@/lib/api';
import { getUpcomingDays, toDateKey } from '@/lib/dates';
import { spacing } from '@/theme';

export function TripsScreen() {
  const api = useApi();
  const { state, reload } = useLoad(useCallback(() => api.getRoutes(), [api]));

  if (state.status === 'success' && state.data.length > 0) {
    return <TripPicker routes={state.data} />;
  }
  return (
    <Screen hero={<Welcome />}>
      {state.status === 'loading' ? <LoadingView message="Loading routes…" /> : null}
      {state.status === 'error' ? <ErrorView error={state.error} onRetry={reload} /> : null}
      {state.status === 'success' ? (
        <EmptyView message="No shuttle routes are running right now." />
      ) : null}
    </Screen>
  );
}

function TripPicker({ routes }: { routes: Route[] }) {
  const [route, setRoute] = useState(routes[0]);
  const [days] = useState(() => getUpcomingDays(new Date(), SEEDED_DAYS));
  const [day, setDay] = useState(days[0]);
  const date = toDateKey(day);

  return (
    <Screen
      hero={
        <>
          <Welcome />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.routes}
            contentContainerStyle={styles.routesContent}
          >
            {routes.map((item) => (
              <RouteCard
                key={item.id}
                route={item}
                selected={item.id === route.id}
                onPress={() => setRoute(item)}
              />
            ))}
          </ScrollView>
          <DateField value={day} availableDays={days} onChange={setDay} />
        </>
      }
    >
      <TripList
        routeId={route.id}
        date={date}
        onSelectTrip={(trip) =>
          router.push({
            pathname: '/book',
            params: {
              tripId: trip.id,
              routeId: route.id,
              origin: route.origin,
              destination: route.destination,
              date,
            },
          })
        }
      />
    </Screen>
  );
}

function Welcome() {
  return (
    <>
      <Menu current="trips" />
      <View style={styles.welcome}>
        <AppText accessibilityRole="header" variant="display" color="onPrimary">
          Welcome, pilgrim
        </AppText>
        <AppText color="onPrimary">Choose your route and day to book a shuttle seat.</AppText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  welcome: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  routes: {
    flexGrow: 0,
  },
  routesContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
