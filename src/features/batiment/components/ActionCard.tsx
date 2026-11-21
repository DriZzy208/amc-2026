import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, View } from 'react-native';

import { getSubsidy } from '@/shared/data';
import type { Action } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Card, Text } from '@/shared/ui';

export function ActionCard({
  action,
  done,
  onToggleDone,
}: {
  action: Action;
  done: boolean;
  onToggleDone: () => void;
}) {
  const { colors, spacing } = useTheme();

  return (
    <Card>
      <Text variant="subtitle">{action.title}</Text>
      <Text>{action.why}</Text>
      <Text color="textMuted">Coût estimé : {action.estimatedCost}</Text>
      {action.subsidies.map(getSubsidy).map((subsidy) => (
        <View key={subsidy.id} style={{ gap: spacing.xs }}>
          <Text bold>{subsidy.name}</Text>
          <Text variant="caption" color="textMuted">
            {subsidy.maxAmount}
          </Text>
          <Button
            title="Voir la subvention"
            variant="ghost"
            style={{ paddingHorizontal: 0 }}
            onPress={() => WebBrowser.openBrowserAsync(subsidy.url)}
          />
        </View>
      ))}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        onPress={onToggleDone}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Ionicons
          name={done ? 'checkbox' : 'square-outline'}
          size={24}
          color={done ? colors.success : colors.textMuted}
        />
        <Text bold>Fait</Text>
      </Pressable>
    </Card>
  );
}
