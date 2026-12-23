import type { ComponentRef, Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, radii, spacing, touchTarget, typography } from '@/theme';

import { AppText } from './AppText';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function FormField({ label, error, ...inputProps }: Props) {
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        // Says the error too, so it is heard whenever the field is reached.
        accessibilityLabel={error ? `${label}, ${error}` : label}
        selectionColor={colors.primary}
        style={[styles.input, error ? styles.inputInvalid : null]}
        {...inputProps}
      />
      {error ? (
        <AppText accessibilityRole="alert" variant="caption" color="error">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  input: {
    ...typography.body,
    minHeight: touchTarget,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.control,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputInvalid: {
    borderColor: colors.error,
  },
});
