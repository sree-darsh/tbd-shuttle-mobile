import { randomUUID } from 'expo-crypto';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NetworkError, useApi, type Booking, type BookingRequest, type Trip } from '@/lib/api';
import { toBookingRequest, validateBookingForm, type BookingFormValues } from '@/lib/bookingForm';
import { getErrorMessage } from '@/lib/errorMessage';
import { useLanguage } from '@/lib/LanguageProvider';
import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { FormField } from './FormField';

type Props = {
  trip: Trip;
  /** `request` is what the pilgrim last asked for, which `booking` may differ from. */
  onBooked: (booking: Booking, request: BookingRequest) => void;
};

export function BookingForm({ trip, onBooked }: Props) {
  const api = useApi();
  const { t } = useLanguage();
  const [values, setValues] = useState<BookingFormValues>({ name: '', phone: '', seats: '1' });
  const [touched, setTouched] = useState({ name: false, phone: false, seats: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<unknown>(null);
  // One id for every try from this form, even if the values change in between: an earlier try
  // that seemed to fail may have been booked, and this is how the server recognises it.
  const [requestId] = useState(randomUUID);
  // State updates too late to stop a second tap that lands before the next render.
  const isInFlight = useRef(false);

  const errors = validateBookingForm(values, trip.remainingSeats, t);

  function fieldProps(field: keyof BookingFormValues) {
    return {
      value: values[field],
      error: touched[field] ? errors[field] : undefined,
      editable: !isSubmitting,
      onChangeText: (text: string) => setValues((current) => ({ ...current, [field]: text })),
      onBlur: () => setTouched((current) => ({ ...current, [field]: true })),
    };
  }

  async function handleSubmit() {
    setTouched({ name: true, phone: true, seats: true });
    if (isInFlight.current || Object.keys(errors).length > 0) {
      return;
    }
    isInFlight.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const request = toBookingRequest(requestId, trip.id, values);
      onBooked(await api.createBooking(request), request);
    } catch (error) {
      setSubmitError(error);
      isInFlight.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.form}>
      <FormField 
        label={t.name}
        autoComplete="name"
        autoCapitalize="words"
        {...fieldProps('name')}
      />
      <FormField
        label={t.phone}
        autoComplete="tel"
        keyboardType="phone-pad"
        {...fieldProps('phone')}
      />
      <FormField label={t.seatCount} keyboardType="number-pad" {...fieldProps('seats')} />
      {submitError ? (
        <AppText accessibilityRole="alert" color="error">
          {submitError instanceof NetworkError
            ? t.bookingUnconfirmed
            : getErrorMessage(submitError, t)}
        </AppText>
      ) : null}
      <Button
        label={isSubmitting ? t.booking : t.bookSeats}
        busy={isSubmitting}
        onPress={() => void handleSubmit()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.xl,
  },
});
