import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatDay, formatMonth, getMonthWeeks, toDateKey } from '@/lib/dates';
import { colors, radii, touchTarget } from '@/theme';

import { AppText } from './AppText';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type Props = {
  selected: Date;
  /** Days that can be picked, earliest first. */
  availableDays: Date[];
  onSelect: (day: Date) => void;
};

export function Calendar({ selected, availableDays, onSelect }: Props) {
  const [month, setMonth] = useState(() => startOfMonth(selected));
  const availableKeys = new Set(availableDays.map(toDateKey));
  const firstMonth = startOfMonth(availableDays[0]);
  const lastMonth = startOfMonth(availableDays[availableDays.length - 1]);

  return (
    <View>
      <View style={styles.header}>
        <MonthButton
          label="Previous month"
          symbol="‹"
          disabled={month <= firstMonth}
          onPress={() => setMonth(addMonths(month, -1))}
        />
        <AppText accessibilityRole="header" variant="bodyStrong">
          {formatMonth(month)}
        </AppText>
        <MonthButton
          label="Next month"
          symbol="›"
          disabled={month >= lastMonth}
          onPress={() => setMonth(addMonths(month, 1))}
        />
      </View>
      <View style={styles.week}>
        {weekdays.map((weekday) => (
          <View key={weekday} style={styles.cell}>
            <AppText variant="caption" color="textMuted">
              {weekday}
            </AppText>
          </View>
        ))}
      </View>
      {getMonthWeeks(month.getFullYear(), month.getMonth()).map((week, weekIndex) => (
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

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(month: Date, count: number): Date {
  return new Date(month.getFullYear(), month.getMonth() + count, 1);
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
      <AppText variant="display" color="action">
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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={formatDay(day)}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.cell,
        !disabled && styles.available,
        selected && styles.selected,
        disabled && styles.unavailable,
      ]}
    >
      <AppText
        variant={disabled ? 'body' : 'bodyStrong'}
        color={selected ? 'onPrimary' : disabled ? 'textMuted' : 'primary'}
      >
        {day.getDate()}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  week: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: 2,
  },
  cell: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.control,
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
