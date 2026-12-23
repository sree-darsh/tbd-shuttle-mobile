import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { SplashOverlay } from '@/components/SplashOverlay';
import { CancellationsProvider } from '@/lib/CancellationsProvider';
import { RoutesProvider } from '@/lib/RoutesProvider';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <RoutesProvider>
      <CancellationsProvider>
        <Stack
          screenOptions={{
            headerTintColor: colors.onPrimary,
            headerStyle: { backgroundColor: colors.primary },
            headerShadowVisible: false,
            // iOS 26+ defaults to a transparent header, which draws over the top of the screen.
            headerTransparent: false,
            contentStyle: { backgroundColor: colors.primary },
          }}
        >
          <Stack.Screen name="index" options={{ title: 'Pilgrim Shuttle', animation: 'none' }} />
          <Stack.Screen
            name="trips"
            // One screen per selection, so back returns to the previous one. Without this, a link
            // opened while trips are showing would replace the selection instead of adding to it.
            dangerouslySingular={(_, { route, date }) => `trips/${route}/${date}`}
            options={{ title: 'Pilgrim Shuttle', animation: 'none' }}
          />
          <Stack.Screen
            name="bookings"
            // Switches in place like a tab, because the menu is on both screens.
            options={{ title: 'Pilgrim Shuttle', animation: 'none', headerBackVisible: false }}
          />
          <Stack.Screen
            name="book"
            // Tapping a trip twice must not open two booking forms.
            dangerouslySingular={(_, { tripId }) => `book/${tripId}`}
            options={{ title: 'Book seats' }}
          />
        </Stack>
      </CancellationsProvider>
      <SplashOverlay />
      <StatusBar style="light" />
    </RoutesProvider>
  );
}
