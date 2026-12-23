import { Pressable, StyleSheet, View } from 'react-native';

import { formatDay, toDateKey } from '@/lib/dates';
import { useLanguage } from '@/lib/LanguageProvider';
import { colors, radii, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';

type Props = {
  selected: Date;
  days: Date[];
  onSelect: (day: Date) => void;
};

/** The days as rows, for when text is too large or the screen too narrow for `Calendar`. */
export function DayList({ selected, days, onSelect }: Props) {
  const { language } = useLanguage();
  return (
    <View style={styles.list}>
      {days.map((day) => {
        const isSelected = toDateKey(day) === toDateKey(selected);
        return (
          <Pressable
            key={toDateKey(day)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(day)}
            style={[styles.day, isSelected && styles.selected]}
          >
            <AppText variant="bodyStrong" color={isSelected ? 'onPrimary' : 'primary'}>
              {formatDay(day, language)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.xs,
  },
  day: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.control,
    backgroundColor: colors.tint,
  },
  selected: {
    backgroundColor: colors.primary,
  },
});
