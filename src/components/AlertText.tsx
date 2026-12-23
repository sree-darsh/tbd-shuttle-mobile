import { useEffect, type ComponentProps } from 'react';

import { announce } from '@/lib/screenReader';

import { AppText } from './AppText';

type Props = Omit<ComponentProps<typeof AppText>, 'children'> & { children: string };

/**
 * A message that screen readers read as soon as it appears. The alert role alone only does
 * that in browsers.
 */
export function AlertText({ children, ...textProps }: Props) {
  useEffect(() => announce(children), [children]);
  return (
    <AppText accessibilityRole="alert" {...textProps}>
      {children}
    </AppText>
  );
}
