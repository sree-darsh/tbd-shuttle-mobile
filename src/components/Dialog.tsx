import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dialogLayout, radii, spacing } from '@/theme';

import { AppText } from './AppText';

type Props = {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** A panel over a dimmed page. Tapping outside it or pressing back closes it. */
export function Dialog({ title, visible, onClose, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose}>
      <View
        style={[
          styles.overlay,
          {
            paddingTop: insets.top + dialogLayout.margin,
            paddingBottom: insets.bottom + dialogLayout.margin,
          },
        ]}
      >
        <Pressable
          accessible={false}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, styles.backdrop]}
        />
        <View accessibilityViewIsModal style={styles.dialog}>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
            <AppText accessibilityRole="header" variant="title">
              {title}
            </AppText>
            {children}
          </ScrollView>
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
    paddingHorizontal: dialogLayout.margin,
  },
  backdrop: {
    backgroundColor: colors.backdrop,
  },
  dialog: {
    width: '100%',
    maxWidth: dialogLayout.maxWidth,
    maxHeight: '100%',
    overflow: 'hidden',
    borderRadius: radii.card,
    backgroundColor: colors.surface,
  },
  scroll: {
    flexGrow: 0,
  },
  content: {
    gap: spacing.sm,
    padding: dialogLayout.padding,
  },
});
