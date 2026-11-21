import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import type { Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

import { formatCount, unprotectedCount } from '../sector';
import { RiskDot } from './RiskDot';

type Props = {
  sector: Sector;
  onOpen: () => void;
  onClose: () => void;
};

export function SelectedSectorBar({ sector, onOpen, onClose }: Props) {
  const { colors, spacing, fontSize } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.md,
        backgroundColor: colors.surface,
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fermer la sélection"
        hitSlop={spacing.sm}
        onPress={onClose}>
        <Ionicons name="close" size={fontSize.subtitle} color={colors.textMuted} />
      </Pressable>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <RiskDot level={sector.rainRisk} />
          <Text bold numberOfLines={1} style={{ flexShrink: 1 }}>
            {sector.name}
          </Text>
        </View>
        <Text variant="caption" color="textMuted" numberOfLines={1}>
          {formatCount(unprotectedCount(sector))} sans protection connue
        </Text>
      </View>
      <Button
        title="Voir le détail"
        onPress={onOpen}
        style={{ alignSelf: 'center', paddingHorizontal: spacing.lg }}
      />
    </View>
  );
}
