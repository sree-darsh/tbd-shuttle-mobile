import { router } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/AppText';
import { Chip } from '@/components/Chip';
import { RouteCard } from '@/components/RouteCard';
import { Screen } from '@/components/Screen';
import { EmptyView, ErrorView, LoadingView } from '@/components/StatusViews';
import { TripList } from '@/components/TripList';
import { useLoad } from '@/hooks/useLoad';
import { SEEDED_DAYS, useApi, type Route } from '@/lib/api';
import { formatDay, getUpcomingDays, toDateKey } from '@/lib/dates';
import { spacing } from '@/theme';

export function TripsScreen() {
  const api = useApi();
  const { state, reload } = useLoad(useCallback(() => api.getRoutes(), [api]));

  if (state.status === 'success' && state.data.length > 0) {
    return <TripPicker routes={state.data} />;
  }
  return (
    <Screen>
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
  const [date, setDate] = useState(() => toDateKey(days[0]));

  return (
    <Screen
      hero={
        <>
          <OptionRow title="Route">
            {routes.map((item) => (
              <RouteCard
                key={item.id}
                route={item}
                selected={item.id === route.id}
                onPress={() => setRoute(item)}
              />
            ))}
          </OptionRow>
          <OptionRow title="Date">
            {days.map((day) => (
              <Chip
                key={toDateKey(day)}
                label={formatDay(day)}
                selected={toDateKey(day) === date}
                onPress={() => setDate(toDateKey(day))}
              />
            ))}
          </OptionRow>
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

function OptionRow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <AppText accessibilityRole="header" variant="label" color="onPrimary" style={styles.title}>
        {title}
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.row}
        contentContainerStyle={styles.rowContent}
      >
        {children}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  row: {
    flexGrow: 0,
  },
  rowContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
