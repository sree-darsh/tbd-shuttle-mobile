import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useApi, type Booking, type Trip } from '@/lib/api';
import { toBookingRequest, validateBookingForm, type BookingFormValues } from '@/lib/bookingForm';
import { colors } from '@/theme/colors';

import { Button } from './Button';
import { FormField } from './FormField';
import { getErrorMessage } from './StatusViews';

type Props = {
  trip: Trip;
  onBooked: (booking: Booking) => void;
};

export function BookingForm({ trip, onBooked }: Props) {
  const api = useApi();
  const [values, setValues] = useState<BookingFormValues>({ name: '', phone: '', seats: '1' });
  const [touched, setTouched] = useState({ name: false, phone: false, seats: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // State updates too late to stop a second tap that lands before the next render.
  const isInFlight = useRef(false);

  const errors = validateBookingForm(values, trip.remainingSeats);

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
      onBooked(await api.createBooking(toBookingRequest(trip.id, values)));
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    }
    isInFlight.current = false;
    setIsSubmitting(false);
  }

  return (
    <View style={styles.form}>
      <FormField label="Name" autoComplete="name" autoCapitalize="words" {...fieldProps('name')} />
      <FormField
        label="Phone number"
        autoComplete="tel"
        keyboardType="phone-pad"
        {...fieldProps('phone')}
      />
      <FormField label="Number of seats" keyboardType="number-pad" {...fieldProps('seats')} />
      {submitError ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {submitError}
        </Text>
      ) : null}
      <Button
        label={isSubmitting ? 'Booking…' : 'Book seats'}
        busy={isSubmitting}
        onPress={() => void handleSubmit()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 20,
  },
  error: {
    fontSize: 15,
    color: colors.error,
  },
});
