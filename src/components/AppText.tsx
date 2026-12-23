import { Text, type TextProps } from 'react-native';

import { colors, typography } from '@/theme';

type Props = TextProps & {
  variant?: keyof typeof typography;
  color?: keyof typeof colors;
};

/** All text in the app goes through here, so sizes and colours come from the theme. */
export function AppText({ variant = 'body', color = 'text', style, ...textProps }: Props) {
  return <Text style={[typography[variant], { color: colors[color] }, style]} {...textProps} />;
}
