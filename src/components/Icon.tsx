import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, useWindowDimensions } from 'react-native';

import { colors } from '@/theme';

export type IconName = SymbolViewProps['name'];

type Props = {
  name: IconName;
  color: keyof typeof colors;
  size?: number;
};

/** Decoration only: put the meaning in the label of the control around it. */
export function Icon({ name, color, size = 24 }: Props) {
  const { fontScale } = useWindowDimensions();
  // On Android the icon is text, which grows with the phone's text size but its box does not.
  const symbolSize = Platform.OS === 'android' ? size / fontScale : size;
  return (
    <SymbolView
      name={name}
      size={symbolSize}
      tintColor={colors[color]}
      style={{ width: size, height: size }}
    />
  );
}
