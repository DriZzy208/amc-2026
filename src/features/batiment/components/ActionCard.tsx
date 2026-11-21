import { Ionicons } from '@expo/vector-icons';
import { Pressable } from 'react-native';

import { getSubsidy } from '@/shared/data';
import type { Action } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import { InfoRow } from './InfoRow';
import { SubsidySheet } from './SubsidySheet';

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
      <InfoRow label="Coût estimé" value={action.estimatedCost} />
      <Text variant="subtitle">Aide financière</Text>
      {action.subsidies.map(getSubsidy).map((subsidy) => (
        <SubsidySheet key={subsidy.id} subsidy={subsidy} />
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
        <Text bold color={done ? 'success' : undefined}>
          {done ? 'Fait' : 'Marquer comme fait'}
        </Text>
      </Pressable>
    </Card>
  );
}
