import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon } from '@/shared/ui';

// Native Liquid Glass on iOS 26+; elsewhere the same capsule on the pale brand green.
const GLASS = isLiquidGlassAvailable();

/** Large capsule search field: magnifier, text, and an X that clears and closes it while in use. */
export function SearchField({
  value,
  onChangeText,
  onFocus,
  onBlur,
  focusSignal,
  ...rest
}: TextInputProps & {
  value: string;
  onChangeText: (text: string) => void;
  /** Each new value opens the field (keyboard up), e.g. when another tab sends here. */
  focusSignal?: string;
}) {
  const { colors, spacing, radius, fontSize } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  const Container = GLASS ? GlassView : View;

  useEffect(() => {
    if (!focusSignal) return;
    // Wait for the tab switch to finish before raising the keyboard.
    const timer = setTimeout(() => input.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [focusSignal]);

  function close() {
    onChangeText('');
    input.current?.blur();
  }

  return (
    <Container
      {...(GLASS ? { isInteractive: true, glassEffectStyle: 'regular' as const } : {})}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.xl,
        borderRadius: radius.pill,
        backgroundColor: GLASS ? undefined : colors.primarySoft,
      }}>
      <Icon name="search" size={24} color="primaryDark" />
      <TextInput
        ref={input}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={{
          flex: 1,
          paddingVertical: spacing.xl,
          color: colors.text,
          fontSize: fontSize.subtitle,
        }}
        {...rest}
      />
      {value || focused ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fermer la recherche"
          hitSlop={spacing.sm}
          onPress={close}>
          <Icon name="close" size={24} color="textMuted" />
        </Pressable>
      ) : null}
    </Container>
  );
}
