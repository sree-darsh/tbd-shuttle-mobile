import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';

export function LoadingView({ message }: { message: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <AppText color="textMuted" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

export function EmptyView({ message }: { message: string }) {
  return (
    <View style={styles.container}>
      <AppText color="textMuted" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

type ErrorViewProps = {
  error: unknown;
  onRetry: () => void;
};

export function ErrorView({ error, onRetry }: ErrorViewProps) {
  return (
    <View style={styles.container}>
      <AppText accessibilityRole="alert" color="textMuted" style={styles.message}>
        {getErrorMessage(error)}
      </AppText>
      <Button label="Try again" onPress={onRetry} />
    </View>
  );
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  message: {
    textAlign: 'center',
  },
});
