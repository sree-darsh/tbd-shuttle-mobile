import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { formatDay } from '@/lib/dates';
import { colors, radii, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Calendar } from './Calendar';

type Props = {
  value: Date;
  /** Days that can be picked, earliest first. */
  availableDays: Date[];
  onChange: (day: Date) => void;
};

/** Shows the chosen day and opens a calendar to change it. Made for the blue hero. */
export function DateField({ value, availableDays, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Date, ${formatDay(value)}`}
        accessibilityHint="Opens a calendar"
        onPress={() => setIsOpen(true)}
        style={styles.field}
      >
        <AppText variant="bodyStrong">{formatDay(value)}</AppText>
        <AppText variant="label" color="action">
          Change date
        </AppText>
      </Pressable>
      <Modal transparent animationType="fade" visible={isOpen} onRequestClose={close}>
        <View style={styles.overlay}>
          <Pressable
            accessible={false}
            onPress={close}
            style={[StyleSheet.absoluteFill, styles.backdrop]}
          />
          <View accessibilityViewIsModal style={styles.dialog}>
            <AppText accessibilityRole="header" variant="title">
              Choose a date
            </AppText>
            <AppText variant="caption" color="textMuted">
              Seats can be booked up to {formatDay(availableDays[availableDays.length - 1])}.
            </AppText>
            <Calendar
              selected={value}
              availableDays={availableDays}
              onSelect={(day) => {
                onChange(day);
                close();
              }}
            />
            <Button label="Close" onPress={close} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.control,
    backgroundColor: colors.surface,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  backdrop: {
    backgroundColor: colors.backdrop,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
});
