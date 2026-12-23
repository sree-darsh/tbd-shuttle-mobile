import { Pressable, StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/LanguageProvider';
import type { Language } from '@/lib/messages';
import { colors, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';

// Each in its own language, so people can find theirs whatever the app is showing.
const languages: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'ml', name: 'മലയാളം' },
];

/** Changes the language of the whole app. Made for the blue hero. */
export function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t.language} style={styles.row}>
      {languages.map(({ code, name }) => (
        <Pressable
          key={code}
          accessibilityRole="radio"
          accessibilityLabel={name}
          accessibilityState={{ checked: code === language }}
          onPress={() => setLanguage(code)}
          style={styles.option}
        >
          <View style={[styles.name, code === language && styles.selected]}>
            <AppText variant="label" color="onPrimary">
              {name}
            </AppText>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.sm,
  },
  option: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  name: {
    paddingVertical: spacing.xs,
    borderBottomWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: colors.onPrimary,
  },
});
