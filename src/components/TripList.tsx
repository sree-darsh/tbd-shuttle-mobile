import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { useLoad } from '@/hooks/useLoad';
import { useApi, type Trip } from '@/lib/api';
import { useLanguage } from '@/lib/LanguageProvider';
import { spacing } from '@/theme';

import { EmptyView, ErrorView, LoadingView } from './StatusViews';
import { TripCard } from './TripCard';

type Props = {
  routeId: string;
  date: string;
  onSelectTrip: (trip: Trip) => void;
};

export function TripList({ routeId, date, onSelectTrip }: Props) {
  const api = useApi();
  const { t } = useLanguage();
  const { state, reload } = useLoad(
    useCallback(() => api.getTrips(routeId, date), [api, routeId, date])
  );

  // Seat counts may have changed while another screen was open.
  const hasBeenFocused = useRef(false);
  useFocusEffect(
    useCallback(() => {
      if (hasBeenFocused.current) {
        reload();
      }
      hasBeenFocused.current = true;
    }, [reload])
  );

  if (state.status === 'loading') {
    return <LoadingView message={t.loadingTrips} />;
  }
  if (state.status === 'error') {
    return <ErrorView error={state.error} onRetry={reload} />;
  }
  if (state.data.length === 0) {
    return <EmptyView message={t.noTrips} />;
  }
  return (
    <View style={styles.list}>
      {state.data.map((trip) => (
        <TripCard key={trip.id} trip={trip} onPress={() => onSelectTrip(trip)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
});
