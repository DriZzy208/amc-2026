import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';

import type { Subsidy } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

/** One subsidy program, as a sub-point of the aid list: a bullet, the name and the official link. */
export function SubsidySheet({ subsidy, enabled }: { subsidy: Subsidy; enabled: boolean }) {
  const { colors, spacing, radius, fontSize } = useTheme();
  const dot = spacing.xs + 2;

  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <View
        style={{
          width: dot,
          height: dot,
          borderRadius: radius.pill,
          backgroundColor: colors.primary,
          // Centered on the first line of the name.
          marginTop: (fontSize.body * 1.4 - dot) / 2,
        }}
      />
      <View style={{ flex: 1 }}>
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
            paddingVertical: spacing.xs,
            opacity: pressed ? 0.7 : 1,
          })}>
          <Text
            weight="semibold"
            color="primary"
            style={{ flexShrink: 1, textDecorationLine: 'underline' }}>
            {t('Voir le programme officiel', 'See the official program')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
