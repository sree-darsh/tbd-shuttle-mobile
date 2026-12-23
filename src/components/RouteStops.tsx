import { StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/LanguageProvider';
import { colors, spacing } from '@/theme';

import { AppText } from './AppText';

type Props = {
  origin: string;
  destination: string;
  /** Use on the blue hero, where dark text is unreadable. */
  inverted?: boolean;
};

/** Origin over destination, joined by a line. */
export function RouteStops({ origin, destination, inverted = false }: Props) {
  const { t } = useLanguage();
  const textColor = inverted ? 'onPrimary' : 'text';
  const ringColor = inverted ? colors.onPrimary : colors.primary;
  return (
    <View style={styles.row}>
      <View style={styles.track}>
        <View style={[styles.ring, { borderColor: ringColor }]} />
        <View style={[styles.line, inverted && styles.lineInverted]} />
        <View
          style={[styles.ring, { borderColor: inverted ? colors.onPrimary : colors.destination }]}
        />
      </View>
      <View style={styles.names}>
        <AppText variant="bodyStrong" color={textColor}>
          {t.place(origin)}
        </AppText>
        <AppText variant="bodyStrong" color={textColor}>
          {t.place(destination)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexShrink: 1,
    flexDirection: 'row',
    gap: spacing.md,
  },
  track: {
    alignItems: 'center',
    paddingVertical: 3,
  },
  ring: {
    width: 14,
    height: 14,
    borderWidth: 3,
    borderRadius: 7,
  },
  line: {
    flex: 1,
    width: 1,
    backgroundColor: colors.border,
  },
  lineInverted: {
    backgroundColor: colors.onPrimaryBorder,
  },
  names: {
    flexShrink: 1,
    gap: spacing.md,
  },
});
