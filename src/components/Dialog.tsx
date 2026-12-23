import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '@/theme';

import { AppText } from './AppText';

type Props = {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** A panel over a dimmed page. Tapping outside it or pressing back closes it. */
export function Dialog({ title, visible, onClose, children }: Props) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, styles.backdrop]}
        />
        <View accessibilityViewIsModal style={styles.dialog}>
          <AppText accessibilityRole="header" variant="title">
            {title}
          </AppText>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  backdrop: {
    backgroundColor: colors.backdrop,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
});
