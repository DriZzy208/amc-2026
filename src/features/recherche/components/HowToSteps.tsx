import { View } from 'react-native';

import { useBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Icon, Text, type IconName } from '@/shared/ui';

/** Three short steps under the search field explaining how to use the app. */
export function HowToSteps() {
  const { spacing } = useTheme();
  const brand = useBrand();

  const steps: { icon: IconName; text: string }[] = [
    { icon: 'search', text: `Cherche une adresse à ${brand.cityName}.` },
    { icon: 'document', text: 'Obtiens le rapport complet du bâtiment.' },
    { icon: 'checkbox-checked', text: 'Ajoute ton bâtiment au carnet pour suivre tes travaux.' },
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
