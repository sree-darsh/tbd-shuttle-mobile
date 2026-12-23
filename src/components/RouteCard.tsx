import { Pressable, StyleSheet, type LayoutChangeEvent } from 'react-native';

import type { Route } from '@/lib/api';
import { useLanguage } from '@/lib/LanguageProvider';
import { colors, radii, spacing } from '@/theme';

import { RouteStops } from './RouteStops';

type Props = {
  route: Route;
  selected: boolean;
  onPress: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
};

export function RouteCard({ route, selected, onPress, onLayout }: Props) {
  const { t } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.routeName(t.place(route.origin), t.place(route.destination))}
      accessibilityState={{ selected }}
      onPress={onPress}
      onLayout={onLayout}
      style={[styles.card, selected && styles.selected]}
    >
      <RouteStops origin={route.origin} destination={route.destination} inverted={!selected} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minWidth: 144,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.onPrimaryBorder,
    borderRadius: radii.card,
  },
  selected: {
    borderColor: colors.surface,
    backgroundColor: colors.surface,
  },
});
