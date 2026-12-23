import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { formatDay } from '@/lib/dates';
import { useLanguage } from '@/lib/LanguageProvider';
import { colors, radii, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Calendar, calendarFits } from './Calendar';
import { DayList } from './DayList';
import { Dialog } from './Dialog';

type Props = {
  value: Date;
  /** Days that can be picked, earliest first. */
  availableDays: Date[];
  onChange: (day: Date) => void;
};

/** Shows the chosen day and opens a calendar to change it. Made for the blue hero. */
export function DateField({ value, availableDays, onChange }: Props) {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const close = () => setIsOpen(false);

  function select(day: Date) {
    onChange(day);
    close();
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.dateLabel(formatDay(value, language))}
        accessibilityHint={t.dateHint}
        onPress={() => setIsOpen(true)}
        style={styles.field}
      >
        <View style={styles.value}>
          <AppText variant="caption" color="textMuted">
            {t.date}
          </AppText>
          <AppText variant="bodyStrong">{formatDay(value, language)}</AppText>
        </View>
        <AppText variant="label" color="primary">
          {t.change}
        </AppText>
      </Pressable>
      <Dialog title={t.chooseDate} visible={isOpen} onClose={close}>
        <AppText variant="caption" color="textMuted">
          {t.lastDate(formatDay(availableDays[availableDays.length - 1], language))}
        </AppText>
        {calendarFits(width, fontScale) ? (
          <Calendar selected={value} availableDays={availableDays} onSelect={select} />
        ) : (
          <DayList selected={value} days={availableDays} onSelect={select} />
        )}
        <Button label={t.close} onPress={close} />
      </Dialog>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: touchTarget,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  value: {
    flexShrink: 1,
    gap: spacing.xs,
  },
});
