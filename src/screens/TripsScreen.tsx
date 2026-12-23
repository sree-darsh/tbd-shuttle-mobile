import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { EmptyView, ErrorView, LoadingView } from '@/components/StatusViews';
import { TripList } from '@/components/TripList';
import { useLoad } from '@/hooks/useLoad';
import { SEEDED_DAYS, useApi, type Route } from '@/lib/api';
import { formatDay, getUpcomingDays, toDateKey } from '@/lib/dates';
import { colors } from '@/theme/colors';

export function TripsScreen() {
  const api = useApi();
  const { state, reload } = useLoad(useCallback(() => api.getRoutes(), [api]));

  if (state.status === 'loading') {
    return <LoadingView message="Loading routes…" />;
  }
  if (state.status === 'error') {
    return <ErrorView error={state.error} onRetry={reload} />;
  }
  if (state.data.length === 0) {
    return <EmptyView message="No shuttle routes are running right now." />;
  }
  return <TripPicker routes={state.data} />;
}

function TripPicker({ routes }: { routes: Route[] }) {
  const [route, setRoute] = useState(routes[0]);
  const [days] = useState(() => getUpcomingDays(new Date(), SEEDED_DAYS));
  const [date, setDate] = useState(() => toDateKey(days[0]));

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        Route
      </Text>
      <ChipRow>
        {routes.map((item) => (
          <Chip
            key={item.id}
            label={getRouteName(item)}
            selected={item.id === route.id}
            onPress={() => setRoute(item)}
          />
        ))}
      </ChipRow>
      <Text accessibilityRole="header" style={styles.heading}>
        Date
      </Text>
      <ChipRow>
        {days.map((day) => (
          <Chip
            key={toDateKey(day)}
            label={formatDay(day)}
            selected={toDateKey(day) === date}
            onPress={() => setDate(toDateKey(day))}
          />
        ))}
      </ChipRow>
      <View style={styles.trips}>
        <TripList
          routeId={route.id}
          date={date}
          onSelectTrip={(trip) =>
            router.push({
              pathname: '/book',
              params: { tripId: trip.id, routeId: route.id, routeName: getRouteName(route), date },
            })
          }
        />
      </View>
    </View>
  );
}

function ChipRow({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipRow}
      contentContainerStyle={styles.chipRowContent}
    >
      {children}
    </ScrollView>
  );
}

function getRouteName(route: Route): string {
  return `${route.origin} → ${route.destination}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heading: {
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 8,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  chipRow: {
    flexGrow: 0,
  },
  chipRowContent: {
    gap: 8,
    paddingHorizontal: 16,
  },
  trips: {
    flex: 1,
    marginTop: 8,
  },
});
