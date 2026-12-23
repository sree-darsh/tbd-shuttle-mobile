import { Pressable, StyleSheet, View } from 'react-native';

import { useLanguage } from '@/lib/LanguageProvider';
import type { Language } from '@/lib/messages';
import { colors, spacing, touchTarget } from '@/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

// Each in its own script, so people can find theirs whatever the app is showing.
const languages: { code: Language; name: string }[] = [
  { code: 'en', name: 'EN' },
  { code: 'ml', name: 'മ' },
];

/** Switches the whole app between its two languages. Made for the blue hero. */
export function LanguageSwitch() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t.changeLanguage}
      onPress={() => setLanguage(language === 'en' ? 'ml' : 'en')}
      style={styles.target}
    >
      {({ pressed }) => (
        <View style={[styles.pill, pressed && styles.pressed]}>
          <Icon
            name={{ ios: 'globe', android: 'translate', web: 'translate' }}
            color="primary"
            size={18}
          />
          {languages.map(({ code, name }) => (
            <View key={code} style={[styles.option, code === language && styles.selected]}>
              <AppText variant="label" color={code === language ? 'onPrimary' : 'primary'}>
                {name}
              </AppText>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 3,
    paddingLeft: spacing.sm,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  pressed: {
    backgroundColor: colors.tint,
  },
  option: {
    minWidth: 32,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
    paddingHorizontal: 6,
    borderRadius: 14,
  },
  selected: {
    backgroundColor: colors.primary,
  },
});
