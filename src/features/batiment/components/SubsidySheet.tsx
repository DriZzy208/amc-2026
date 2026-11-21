import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';

import type { Subsidy } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { SUBSIDY_DETAILS } from '../subsidyDetails';
import { TABULAR } from '../tabular';

/** One subsidy program: who pays, how much per measure, conditions and the official link. */
export function SubsidySheet({ subsidy }: { subsidy: Subsidy }) {
  const { spacing } = useTheme();
  const details = SUBSIDY_DETAILS[subsidy.id];

  return (
    <View style={{ gap: spacing.xs }}>
      <Text bold>{subsidy.name}</Text>
      <Text variant="caption" color="textMuted">
        {subsidy.provider}
      </Text>
      {details.amounts.map((item) => (
        <View key={item.label}>
          <Text color="textMuted">{item.label}</Text>
          <Text bold style={TABULAR}>
            {item.amount}
          </Text>
        </View>
      ))}
      {details.conditions.map((condition) => (
        <Text key={condition} variant="caption" color="textMuted">
          • {condition}
        </Text>
      ))}
      <Button
        title="Voir le programme officiel"
        variant="ghost"
        style={{ paddingHorizontal: 0 }}
        onPress={() => WebBrowser.openBrowserAsync(subsidy.url)}
      />
    </View>
  );
}
