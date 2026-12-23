import { Pressable, StyleSheet } from 'react-native';

import type { Route } from '@/lib/api';
import { colors, radii, spacing } from '@/theme';

import { RouteStops } from './RouteStops';

type Props = {
  route: Route;
  selected: boolean;
  onPress: () => void;
};

export function RouteCard({ route, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${route.origin} to ${route.destination}`}
      accessibilityState={{ selected }}
      onPress={onPress}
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
