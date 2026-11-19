import { ScrollView, View, type ViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';

export type ScreenProps = ViewProps & {
  /** Wrap content in a ScrollView. Leave false when the screen renders a FlatList. */
  scroll?: boolean;
  /** Safe area edges to respect. Tabs already handle the bottom inset. */
  edges?: Edge[];
  padded?: boolean;
};

export function Screen({
  scroll,
  edges = ['top'],
  padded = true,
  style,
  children,
  ...rest
}: ScreenProps) {
  const { colors, spacing } = useTheme();
  const inner = [{ padding: padded ? spacing.lg : 0, gap: spacing.lg }, style];

  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.background }}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]} {...rest}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}
