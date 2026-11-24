import { View } from 'react-native';

import type { Brand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Card, Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { fontLabel, iconSetLabel } from '../labels';

const SWATCH_SIZE = 28;

type Props = {
  option: Brand;
  selected: boolean;
  onSelect: () => void;
};

/** One brand of the list: its city, its colors, and the font and icons it uses. */
export function BrandOption({ option, selected, onSelect }: Props) {
  const { dark, colors, spacing, radius } = useTheme();
  const own = option.colors[dark ? 'dark' : 'light'];
  const swatches = [own.primary, own.accent, own.primarySoft];

  return (
    <Card
      onPress={onSelect}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        borderWidth: 2,
        borderColor: selected ? colors.primary : colors.surface,
      }}>
      <View style={{ flexDirection: 'row' }}>
        {swatches.map((swatch, index) => (
          <View
            key={index}
            style={{
              width: SWATCH_SIZE,
              height: SWATCH_SIZE,
              borderRadius: radius.pill,
              backgroundColor: swatch,
              borderWidth: 2,
              borderColor: colors.surface,
              marginLeft: index === 0 ? 0 : -spacing.sm,
            }}
          />
        ))}
      </View>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text variant="subtitle">{option.cityName}</Text>
        <Text variant="caption" color="textMuted">
          {`${fontLabel(option)} · ${t('icônes', 'icons')} ${iconSetLabel(option)}`}
        </Text>
      </View>
      {selected ? <Icon name="verified" color="primary" active /> : null}
    </Card>
  );
}
