import { Pressable, View } from 'react-native';

import { LOCALES, setLocale, t, useLocale } from '@/shared/i18n';
import { useTheme } from '@/shared/theme';

import { Text } from './Text';

/** Two-segment FR | EN switch. Changing it redraws the whole app in the other language. */
export function LanguageToggle() {
  const { colors, radius, spacing } = useTheme();
  const locale = useLocale();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t('Langue', 'Language')}
      style={{
        flexDirection: 'row',
        alignSelf: 'flex-end',
        padding: spacing.xs / 2,
        borderRadius: radius.lg,
        backgroundColor: colors.surfaceAlt,
      }}>
      {LOCALES.map((option) => {
        const selected = option === locale;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option === 'fr' ? 'Français' : 'English'}
            onPress={() => setLocale(option)}
            hitSlop={4}
            style={{
              paddingVertical: spacing.xs,
              paddingHorizontal: spacing.md,
              borderRadius: radius.lg,
              backgroundColor: selected ? colors.surface : 'transparent',
            }}>
            <Text variant="caption" bold color={selected ? 'primary' : 'textMuted'}>
              {option.toUpperCase()}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
