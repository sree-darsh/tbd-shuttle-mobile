import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/theme/colors';

export default function RootLayout() {
  return (
    <>
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Pilgrim Shuttle' }} />
        <Stack.Screen name="book" options={{ title: 'Book seats' }} />
      </Stack>
      <StatusBar style="dark" />
    </>
  );
}
