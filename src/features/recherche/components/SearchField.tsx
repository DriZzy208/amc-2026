import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon } from '@/shared/ui';

// Native Liquid Glass on iOS 26+; elsewhere the same capsule on the pale brand green.
const GLASS = isLiquidGlassAvailable();

/** Large capsule search field: magnifier, text, and a clear button once typed. */
export function SearchField({
  value,
  onChangeText,
  ...rest
}: TextInputProps & { value: string; onChangeText: (text: string) => void }) {
  const { colors, spacing, radius, fontSize } = useTheme();

  const Container = GLASS ? GlassView : View;

  return (
    <Container
      {...(GLASS ? { isInteractive: true, glassEffectStyle: 'regular' as const } : {})}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.pill,
        backgroundColor: GLASS ? undefined : colors.primarySoft,
      }}>
      <Icon name="search" size={20} color="primaryDark" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.textMuted}
        style={{
          flex: 1,
          paddingVertical: spacing.lg,
          color: colors.text,
          fontSize: fontSize.body,
        }}
        {...rest}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Effacer"
          hitSlop={spacing.sm}
          onPress={() => onChangeText('')}>
          <Icon name="close" size={20} color="textMuted" />
        </Pressable>
      ) : null}
    </Container>
  );
}
