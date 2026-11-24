import { View } from 'react-native';

import { useBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Button, Card, Icon, Text, type IconName } from '@/shared/ui';
import { t } from '@/shared/i18n';

const SAMPLE_ICONS: IconName[] = ['home', 'search', 'flood', 'shield', 'calendar', 'tool'];

/** A few elements drawn with the active brand: title, text, icons and the main button. */
export function BrandPreview() {
  const { spacing } = useTheme();
  const brand = useBrand();

  return (
    <Card style={{ gap: spacing.md }}>
      <Text variant="caption" color="textMuted" weight="semibold">
        {t('APERÇU', 'PREVIEW')}
      </Text>
      <Text variant="title" color="primary">
        {brand.appName}
      </Text>
      <Text>{t(brand.copy.welcomeBody)}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {SAMPLE_ICONS.map((name, index) => (
          <Icon key={name} name={name} color="primary" active={index === 0} />
        ))}
      </View>
      <Button
        title={t(`Voir ma maison à ${brand.cityName}`, `See my home in ${brand.cityName}`)}
        fullWidth
      />
    </Card>
  );
}
