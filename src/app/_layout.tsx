import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { SplashOverlay } from '@/components/SplashOverlay';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <>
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
        <Stack.Screen name="index" options={{ title: 'Pilgrim Shuttle' }} />
        <Stack.Screen
          name="bookings"
          // Switches in place like a tab, because the menu is on both screens.
          options={{ title: 'Pilgrim Shuttle', animation: 'none', headerBackVisible: false }}
        />
        <Stack.Screen name="book" options={{ title: 'Book seats' }} />
      </Stack>
      <SplashOverlay />
      <StatusBar style="light" />
    </>
  );
}
