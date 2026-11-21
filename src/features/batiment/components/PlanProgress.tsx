import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Card, Icon, Text } from '@/shared/ui';

import { TABULAR } from '../tabular';

/** Progress of the plan; once every gesture is done, it turns into a short congratulation. */
export function PlanProgress({ done, total }: { done: number; total: number }) {
  const { colors, spacing, radius } = useTheme();
  const complete = done === total;

  if (complete) {
    return (
      <Card
        style={{ backgroundColor: colors.primarySoft, flexDirection: 'row', alignItems: 'center' }}>
        <Icon name="verified" size={20} color="primary" />
        <View style={{ flex: 1, gap: spacing.xs }}>
          <Text bold color="primary">
            Tous les gestes sont faits
          </Text>
          <Text variant="caption">
            Votre sous-sol est mieux protégé. Ajoutez vos factures au carnet pour le prouver.
          </Text>
        </View>
      </Card>
    );
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="caption" color="textMuted" bold style={TABULAR}>
        {done} sur {total} {total > 1 ? 'gestes faits' : 'geste fait'}
      </Text>
      <View
        style={{
          height: spacing.sm,
          borderRadius: radius.pill,
          backgroundColor: colors.surfaceAlt,
          overflow: 'hidden',
        }}>
        <View
          style={{
            width: `${(done / total) * 100}%`,
            height: '100%',
            borderRadius: radius.pill,
            backgroundColor: colors.primary,
          }}
        />
      </View>
    </View>
  );
}
