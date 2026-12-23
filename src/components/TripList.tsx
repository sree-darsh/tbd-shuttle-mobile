import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();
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
  return (
    <FlatList
      data={state.data}
      keyExtractor={(trip) => trip.id}
      renderItem={({ item }) => <TripCard trip={item} onPress={() => onSelectTrip(item)} />}
      ListEmptyComponent={<EmptyView message={t.noTrips} />}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.lg }]}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
});
