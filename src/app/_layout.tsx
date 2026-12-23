import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, useWindowDimensions } from 'react-native';

import { SplashOverlay } from '@/components/SplashOverlay';
import { CancellationsProvider } from '@/lib/CancellationsProvider';
import { LanguageProvider, useLanguage } from '@/lib/LanguageProvider';
import { RoutesProvider } from '@/lib/RoutesProvider';
import { colors } from '@/theme';

const TITLE_SIZE = 20;
// Android scales the header title but not the header, so a larger title would be cut off.
// iOS does not scale it at all.
const MAX_TITLE_SCALE = 1.2;

// The first hides the arrow on phones, the second in browsers.
const noBackArrow = { headerBackVisible: false, headerLeft: () => null };

export default function RootLayout() {
  return (
    <LanguageProvider>
      <RoutesProvider>
        <CancellationsProvider>
          <Screens />
        </CancellationsProvider>
        <SplashOverlay />
        <StatusBar style="light" />
      </RoutesProvider>
    </LanguageProvider>
  );
}

function Screens() {
  const { t } = useLanguage();
  const { fontScale } = useWindowDimensions();
  const titleSize = Math.floor(TITLE_SIZE * Math.min(1, MAX_TITLE_SCALE / fontScale));
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.onPrimary,
        headerStyle: { backgroundColor: colors.primary },
        headerTitleStyle: Platform.OS === 'android' ? { fontSize: titleSize } : undefined,
        headerShadowVisible: false,
        // iOS 26+ defaults to a transparent header, which draws over the top of the screen.
        headerTransparent: false,
        contentStyle: { backgroundColor: colors.primary },
      }}
    >
      <Stack.Screen name="index" options={{ title: t.appTitle, animation: 'none' }} />
      <Stack.Screen
        name="trips"
        // One screen per selection, so back returns to the previous one. Without this, a link
        // opened while trips are showing would replace the selection instead of adding to it.
        dangerouslySingular={(_, { route, date }) => `trips/${route}/${date}`}
        // Picking a route feels like a filter, not a new page, so there is no back arrow. The
        // phone's own back button or gesture still returns to the previous selection.
        options={{ title: t.appTitle, animation: 'none', ...noBackArrow }}
      />
      <Stack.Screen
        name="bookings"
        // Switches in place like a tab, because the tab bar is on both screens.
        options={{ title: t.appTitle, animation: 'none', ...noBackArrow }}
      />
      <Stack.Screen
        name="book"
        // Tapping a trip twice must not open two booking forms.
        dangerouslySingular={(_, { tripId }) => `book/${tripId}`}
        options={{ title: t.bookSeats }}
      />
    </Stack>
  );
}
