import { Pressable, View, type ViewProps } from 'react-native';

import { useTheme } from '@/shared/theme';

export type CardProps = ViewProps & {
  onPress?: () => void;
};

export function Card({ onPress, style, children, ...rest }: CardProps) {
  const { colors, spacing, radius } = useTheme();
  const cardStyle = {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        {...rest}
        onPress={onPress}
        style={({ pressed }) => [cardStyle, { opacity: pressed ? 0.85 : 1 }, style]}>
        {children}
      </Pressable>
    );
  }

  return (
    <View style={[cardStyle, style]} {...rest}>
      {children}
    </View>
  );
}
