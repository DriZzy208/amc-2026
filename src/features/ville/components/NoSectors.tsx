import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { CITY } from '../cityColors';

/** Sized to its content and drawn in the City colors, so it stays in the visible part of the panel. */
export function NoSectors({ topInset }: { topInset: number }) {
  const { spacing } = useTheme();

  return (
    <View
      style={{
        alignItems: 'center',
        gap: spacing.md,
        paddingTop: topInset + spacing.xl,
        paddingHorizontal: spacing.xl,
      }}>
      <Icon name="map" size={40} color="textMuted" scheme="dark" />
      <Text variant="subtitle" center style={{ color: CITY.text }}>
        {t('Aucun secteur pour ce filtre', 'No area for this filter')}
      </Text>
    </View>
  );
}
