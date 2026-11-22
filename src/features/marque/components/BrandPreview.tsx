import { View } from 'react-native';

import { useBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Button, Card, Icon, Text, type IconName } from '@/shared/ui';

const SAMPLE_ICONS: IconName[] = ['home', 'search', 'flood', 'shield', 'calendar', 'tool'];

/** A few elements drawn with the active brand: title, text, icons and the main button. */
export function BrandPreview() {
  const { spacing } = useTheme();
  const brand = useBrand();

  return (
    <Card style={{ gap: spacing.md }}>
      <Text variant="caption" color="textMuted" weight="semibold">
        APERÇU
      </Text>
      <Text variant="title" color="primary">
        {brand.appName}
      </Text>
      <Text>{brand.copy.welcomeBody}</Text>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {SAMPLE_ICONS.map((name, index) => (
          <Icon key={name} name={name} color="primary" active={index === 0} />
        ))}
      </View>
      <Button title={`Voir ma maison à ${brand.cityName}`} fullWidth />
    </Card>
  );
}
