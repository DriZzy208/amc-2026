import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';

import type { Subsidy } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

/** One subsidy program: name and official link. */
export function SubsidySheet({ subsidy, enabled }: { subsidy: Subsidy; enabled: boolean }) {
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <Text bold accessibilityRole="header">
        {subsidy.name}
      </Text>
      <Pressable
        accessibilityRole="link"
        disabled={!enabled}
        tabIndex={enabled ? 0 : -1}
        onPress={() => WebBrowser.openBrowserAsync(subsidy.url)}
        style={({ pressed }) => ({
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.xs,
          paddingVertical: spacing.md,
          opacity: pressed ? 0.7 : 1,
        })}>
        <Text weight="semibold" color="primary" style={{ flexShrink: 1 }}>
          Voir le programme officiel
        </Text>
        <Icon name="arrow-right" color="primary" size={spacing.lg} />
      </Pressable>
    </View>
  );
}
