import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  formatDay,
  formatMonth,
  getDayOfMonth,
  getMonthStart,
  getMonthWeeks,
  toDateKey,
} from '@/lib/dates';
import { useLanguage } from '@/lib/LanguageProvider';
import { colors, dialogLayout, radii, touchTarget } from '@/theme';

import { AppText } from './AppText';

const COLUMNS = 7;
// Width of the widest column heading, "Wed", at the normal text size.
const HEADING_WIDTH = 28;

/** Whether days in a dialog are wide enough to tap and to show their text. */
export function calendarFits(windowWidth: number, fontScale: number): boolean {
  const width = Math.min(dialogLayout.maxWidth, windowWidth - 2 * dialogLayout.margin);
  return width / COLUMNS >= Math.max(touchTarget, HEADING_WIDTH * fontScale);
}

type Props = {
  selected: Date;
  /** Days that can be picked, earliest first. */
  availableDays: Date[];
  onSelect: (day: Date) => void;
};

/** A month grid. Made for `Dialog`: it reaches the dialog's edges to give each day more room. */
export function Calendar({ selected, availableDays, onSelect }: Props) {
  const { language, t } = useLanguage();
  const [month, setMonth] = useState(() => getMonthStart(selected));
  const availableKeys = new Set(availableDays.map(toDateKey));
  const firstMonth = getMonthStart(availableDays[0]);
  const lastMonth = getMonthStart(availableDays[availableDays.length - 1]);

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        <MonthButton
          label={t.previousMonth}
          symbol="‹"
          disabled={month <= firstMonth}
          onPress={() => setMonth(getMonthStart(month, -1))}
        />
        <AppText
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          variant="bodyStrong"
          style={styles.month}
        >
          {formatMonth(month, language)}
        </AppText>
        <MonthButton
          label={t.nextMonth}
          symbol="›"
          disabled={month >= lastMonth}
          onPress={() => setMonth(getMonthStart(month, 1))}
        />
      </View>
      {/* Hidden from screen readers, because every day already says its weekday. */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={styles.week}
      >
        {t.weekdays.map((weekday) => (
          <View key={weekday} style={styles.cell}>
            <AppText variant="caption" color="textMuted" style={styles.weekday}>
              {weekday}
            </AppText>
          </View>
        ))}
      </View>
      {getMonthWeeks(month).map((week, weekIndex) => (
        <View key={weekIndex} style={styles.week}>
          {week.map((day, weekday) =>
            day ? (
              <DayButton
                key={weekday}
                day={day}
                selected={toDateKey(day) === toDateKey(selected)}
                disabled={!availableKeys.has(toDateKey(day))}
                onPress={() => onSelect(day)}
              />
            ) : (
              <View key={weekday} style={styles.cell} />
            )
          )}
        </View>
      ))}
    </View>
  );
}

type MonthButtonProps = {
  label: string;
  symbol: string;
  disabled: boolean;
  onPress: () => void;
};

function MonthButton({ label, symbol, disabled, onPress }: MonthButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.monthButton, disabled && styles.unavailable]}
    >
      <AppText variant="display" color="primary">
        {symbol}
      </AppText>
    </Pressable>
  );
}

type DayButtonProps = {
  day: Date;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
};

function DayButton({ day, selected, disabled, onPress }: DayButtonProps) {
  const { language } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={formatDay(day, language)}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.cell}
    >
      <View
        style={[
          styles.day,
          !disabled && styles.available,
          selected && styles.selected,
          disabled && styles.unavailable,
        ]}
      >
        <AppText
          variant={disabled ? 'body' : 'bodyStrong'}
          color={selected ? 'onPrimary' : disabled ? 'textMuted' : 'primary'}
        >
          {getDayOfMonth(day)}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  calendar: {
    marginHorizontal: -dialogLayout.padding,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthButton: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  month: {
    flexShrink: 1,
    textAlign: 'center',
  },
  week: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    minHeight: touchTarget,
    justifyContent: 'center',
  },
  day: {
    flex: 1,
    // Separates the days without making the area to tap smaller.
    margin: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.control,
  },
  weekday: {
    textAlign: 'center',
  },
  available: {
    backgroundColor: colors.tint,
  },
  selected: {
    backgroundColor: colors.primary,
  },
  unavailable: {
    opacity: 0.4,
  },
});
