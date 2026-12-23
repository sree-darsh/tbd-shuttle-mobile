import type { ComponentRef } from 'react';
import { AccessibilityInfo, Platform, type TextInput, type View } from 'react-native';

type Focusable = ComponentRef<typeof View> | ComponentRef<typeof TextInput>;

// Screen readers ignore a focus request for a view they have not seen yet, and move focus
// themselves when the focused view goes away. This waits for both.
const FOCUS_DELAY_MS = 100;

/** Reads a message aloud, after anything already being read. Browsers use the alert role. */
export function announce(message: string) {
  if (Platform.OS !== 'web') {
    AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
  }
}

/** Moves the screen reader to a view, which reads it aloud. Returns a function that cancels it. */
export function moveScreenReaderTo(getTarget: () => Focusable | null) {
  const timer = setTimeout(() => {
    const target = getTarget();
    if (!target) {
      return;
    }
    if (Platform.OS === 'web') {
      const element = target as unknown as HTMLElement;
      // Lets a view that is not a control take focus.
      if (element.tabIndex < 0) {
        element.tabIndex = -1;
      }
      element.focus();
    } else {
      AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
    }
  }, FOCUS_DELAY_MS);
  return () => clearTimeout(timer);
}
