import { BRANDS, buildBrandId, resetActiveBrand, setActiveBrand, useBrand } from '@/shared/brand';
import { Button, EmptyState, Screen, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { BrandOption } from '../components/BrandOption';
import { BrandPreview } from '../components/BrandPreview';

const OPTIONS = Object.values(BRANDS);

/**
 * Hidden screen for the white-label demo: switches the whole app to another city's colors,
 * font and icons, live. The choice stays on the phone until "Revenir" is pressed.
 */
export function BrandSwitcherScreen() {
  const brand = useBrand();
  const buildBrand = BRANDS[buildBrandId];

  if (OPTIONS.length === 0)
    return <EmptyState title={t('Aucune marque enregistrée', 'No brand registered')} />;

  return (
    <Screen scroll edges={['bottom']}>
      <Text color="textMuted">
        {t(
          'Une seule app, aux couleurs de chaque ville : couleurs, police et icônes changent, les écrans restent les mêmes.',
          'One app, in each city’s colors: colors, font and icons change, the screens stay the same.',
        )}
      </Text>
      {OPTIONS.map((option) => (
        <BrandOption
          key={option.id}
          option={option}
          selected={option.id === brand.id}
          onSelect={() => setActiveBrand(option.id)}
        />
      ))}
      <BrandPreview />
      {brand.id !== buildBrandId ? (
        <Button
          variant="ghost"
          title={t(`Revenir à ${buildBrand.cityName}`, `Back to ${buildBrand.cityName}`)}
          onPress={resetActiveBrand}
        />
      ) : null}
      <Text variant="caption" color="textMuted">
        {t(
          'Démo : les adresses et les données restent celles de l’île de Montréal.',
          'Demo: addresses and data stay those of the island of Montréal.',
        )}
      </Text>
    </Screen>
  );
}
