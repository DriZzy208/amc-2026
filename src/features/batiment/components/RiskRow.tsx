import { View } from 'react-native';

import { riskColor, riskLabel, type RiskLevel } from '@/shared/domain';
import { useTheme, type ColorName } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { TABULAR } from '../tabular';

const DOT_SIZE = 10;

/**
 * One factor on its own line: icon, label (and an optional detail under it), then either a score
 * (colored dot and word) or a plain value.
 */
export function RiskRow({
  icon,
  label,
  level,
  value,
  detail,
  ink,
}: {
  icon: IconName;
  label: string;
  level?: RiskLevel | null;
  value?: string;
  detail?: string;
  ink: ColorName;
}) {
  const { colors, spacing, radius } = useTheme();
  const scored = level !== undefined && level !== null;

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingVertical: spacing.sm,
      }}>
      <Icon name={icon} size={20} color={ink} />
      <View style={{ flex: 1 }}>
        <Text color={ink} style={{ opacity: 0.85 }}>
          {label}
        </Text>
        {detail ? (
          <Text variant="caption" color={ink} style={[TABULAR, { opacity: 0.7 }]}>
            {detail}
          </Text>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        {scored ? (
          <View
            style={{
              width: DOT_SIZE,
              height: DOT_SIZE,
              borderRadius: radius.pill,
              backgroundColor: colors[riskColor(level)],
            }}
          />
        ) : null}
        <Text bold color={ink} style={TABULAR}>
          {scored ? riskLabel(level) : (value ?? t('Non évalué', 'Not assessed'))}
        </Text>
      </View>
    </View>
  );
}
