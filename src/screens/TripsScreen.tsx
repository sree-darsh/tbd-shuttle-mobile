import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AlertText } from '@/components/AlertText';
import { AppText } from '@/components/AppText';
import { DateField } from '@/components/DateField';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { RouteCard } from '@/components/RouteCard';
import { Screen } from '@/components/Screen';
import { EmptyView, ErrorView, LoadingView } from '@/components/StatusViews';
import { TabBar } from '@/components/TabBar';
import { TripList } from '@/components/TripList';
import { SEEDED_DAYS, type Route } from '@/lib/api';
import { formatDay, getUpcomingDays, toDateKey } from '@/lib/dates';
import { useLanguage } from '@/lib/LanguageProvider';
import { useRoutes } from '@/lib/RoutesProvider';
import { getTripsHref, saveSelection, type Selection } from '@/lib/selection';
import { colors, radii, spacing } from '@/theme';

export function TripsScreen() {
  const { t } = useLanguage();
  const { state, reload } = useRoutes();

  if (state.status === 'success' && state.data.length > 0) {
    return <TripPicker routes={state.data} />;
  }
  return (
    <Screen hero={<Welcome />} footer={<TabBar current="trips" />}>
      {state.status === 'loading' ? <LoadingView message={t.loadingRoutes} /> : null}
      {state.status === 'error' ? <ErrorView error={state.error} onRetry={reload} /> : null}
      {state.status === 'success' ? (
        <EmptyView message={t.noRoutes} />
      ) : null}
    </Screen>
  );
}

function TripPicker({ routes }: { routes: Route[] }) {
  const { language, t } = useLanguage();
  const params = useLocalSearchParams<Selection>();
  const [days] = useState(() => getUpcomingDays(new Date(), SEEDED_DAYS));
  const linkedRoute = routes.find((item) => item.id === params.route);
  const linkedDay = days.find((item) => toDateKey(item) === params.date);
  const route = linkedRoute ?? routes[0];
  const day = linkedDay ?? days[0];
  const date = toDateKey(day);
  const routeList = useRef<ComponentRef<typeof ScrollView>>(null);

  useFocusEffect(
    useCallback(() => {
      saveSelection({ route: route.id, date });
    }, [route.id, date])
  );

  function select(next: Selection) {
    const selection = { route: route.id, date, ...next };
    if (selection.route !== route.id || selection.date !== date) {
      router.push(getTripsHref(selection));
    }
  }

  return (
    <Screen
      footer={<TabBar current="trips" />}
      hero={
        <>
          <Welcome />
          <ScrollView
            ref={routeList}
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
                onPress={() => select({ route: item.id })}
                onLayout={(event) => {
                  // Every selection opens a new screen, so bring its route back into view.
                  if (item.id === route.id) {
                    const x = Math.max(0, event.nativeEvent.layout.x - spacing.lg);
                    routeList.current?.scrollTo({ x, animated: false });
                  }
                }}
              />
            ))}
          </ScrollView>
          <DateField value={day} availableDays={days} onChange={(next) => select({ date: toDateKey(next) })} />
        </>
      }
    >
      {params.route && !linkedRoute ? (
        <Notice>
          {t.unknownRoute(t.routeName(t.place(route.origin), t.place(route.destination)))}
        </Notice>
      ) : null}
      {params.date && !linkedDay ? (
        <Notice>{t.unknownDate(formatDay(day, language))}</Notice>
      ) : null}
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

/** Says when a link could not be followed exactly, so nobody books the wrong trip. */
function Notice({ children }: { children: string }) {
  return (
    <View style={styles.notice}>
      <AlertText>{children}</AlertText>
    </View>
  );
}

const WELCOME_WIDTH = 200;

function Welcome() {
  const { t } = useLanguage();
  const { fontScale } = useWindowDimensions();
  return (
    <View style={styles.welcome}>
      <View style={styles.welcomeRow}>
        <AppText
          accessibilityRole="header"
          variant="display"
          color="onPrimary"
          // Room for the longest word. With large text the language switch goes below instead.
          style={[styles.welcomeTitle, { flexBasis: WELCOME_WIDTH * fontScale }]}
        >
          {t.welcome}
        </AppText>
        <LanguageSwitch />
      </View>
      <AppText color="onPrimary">{t.welcomeHint}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  welcomeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
  },
  welcomeTitle: {
    maxWidth: '100%',
    flexGrow: 1,
    flexShrink: 1,
  },
  notice: {
    margin: spacing.lg,
    marginBottom: 0,
    padding: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.tint,
  },
  routes: {
    flexGrow: 0,
  },
  routesContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
});
