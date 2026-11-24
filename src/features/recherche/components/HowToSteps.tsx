import { View } from 'react-native';

import { useBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';
import { t } from '@/shared/i18n';

/** Three short steps under the search field explaining how to use the app. */
export function HowToSteps() {
  const { spacing } = useTheme();
  const brand = useBrand();

  const steps: { icon: IconName; text: string }[] = [
    {
      icon: 'search',
      text: t(
        `Cherche une adresse à ${brand.cityName}.`,
        `Search for an address in ${brand.cityName}.`,
      ),
    },
    {
      icon: 'document',
      text: t('Obtiens le rapport complet du bâtiment.', 'Get the building’s full report.'),
    },
    {
      icon: 'checkbox-checked',
      text: t(
        'Ajoute ton bâtiment au carnet pour suivre tes travaux.',
        'Add your building to your home log to track your work.',
      ),
    },
  ];

  return (
    <View style={{ gap: spacing.md, paddingHorizontal: spacing.sm }}>
      {steps.map((step) => (
        <View
          key={step.icon}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Icon name={step.icon} size={20} color="primary" />
          <Text color="textMuted" style={{ flex: 1 }}>
            {step.text}
          </Text>
        </View>
      ))}
    </View>
  );
}
