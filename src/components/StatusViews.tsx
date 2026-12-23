import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { getErrorMessage } from '@/lib/errorMessage';
import { useLanguage } from '@/lib/LanguageProvider';
import { colors, spacing } from '@/theme';

import { AlertText } from './AlertText';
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
  const { t } = useLanguage();
  return (
    <View style={styles.container}>
      <AlertText color="textMuted" style={styles.message}>
        {getErrorMessage(error, t)}
      </AlertText>
      <Button label={t.tryAgain} onPress={onRetry} />
    </View>
  );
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
    maxWidth: '100%',
    textAlign: 'center',
  },
});
