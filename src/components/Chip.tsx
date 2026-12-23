import { Pressable, StyleSheet } from 'react-native';

import { colors, radii, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

/** One choice in a row of options. Made for the blue hero. */
export function Chip({ label, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
    >
      <AppText variant="label" color={selected ? 'primary' : 'onPrimary'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.onPrimaryBorder,
    borderRadius: radii.control,
  },
  selected: {
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
});
