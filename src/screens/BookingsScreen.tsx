import { useCallback, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { BookingCard } from '@/components/BookingCard';
import { Button } from '@/components/Button';
import { FormField } from '@/components/FormField';
import { LanguageSwitch } from '@/components/LanguageSwitch';
import { Screen } from '@/components/Screen';
import { EmptyView, ErrorView, LoadingView } from '@/components/StatusViews';
import { TabBar } from '@/components/TabBar';
import { useLoad } from '@/hooks/useLoad';
import { useApi } from '@/lib/api';
import { normalizePhone } from '@/lib/bookingForm';
import { useLanguage } from '@/lib/LanguageProvider';
import { spacing } from '@/theme';

type Search = { phone: string };

export function BookingsScreen() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [showError, setShowError] = useState(false);
  const [search, setSearch] = useState<Search | null>(null);
  const phone = normalizePhone(input);

  function handleSearch() {
    setShowError(true);
    if (phone) {
      Keyboard.dismiss();
      setSearch({ phone });
    }
  }

  return (
    <Screen hero={<LanguageSwitch />} footer={<TabBar current="bookings" />}>
      <View style={styles.content}>
        <FormField
          label={t.phoneUsedToBook}
          autoComplete="tel"
          keyboardType="phone-pad"
          value={input}
          error={showError && !phone ? t.phoneError : undefined}
          onChangeText={setInput}
          onSubmitEditing={handleSearch}
        />
        <Button label={t.showBookings} onPress={handleSearch} />
        {search ? <BookingResults search={search} /> : null}
      </View>
    </Screen>
  );
}

/** Loads again for every new `search` object, even when the phone number is the same. */
function BookingResults({ search }: { search: Search }) {
  const api = useApi();
  const { t } = useLanguage();
  const { state, reload } = useLoad(
    useCallback(() => api.getBooking(search.phone), [api, search])
  );

  if (state.status === 'loading') {
    return <LoadingView message={t.loadingBookings} />;
  }
  if (state.status === 'error') {
    return <ErrorView error={state.error} onRetry={reload} />;
  }
  if (state.data.length === 0) {
    return <EmptyView message={t.noBookings} />;
  }
  return state.data.map((booking) => <BookingCard key={booking.id} booking={booking} />);
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
});
