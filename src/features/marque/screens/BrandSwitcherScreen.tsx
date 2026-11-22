import { BRANDS, buildBrandId, resetActiveBrand, setActiveBrand, useBrand } from '@/shared/brand';
import { Button, EmptyState, Screen, Text } from '@/shared/ui';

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

  if (OPTIONS.length === 0) return <EmptyState title="Aucune marque enregistrée" />;

  return (
    <Screen scroll edges={['bottom']}>
      <Text color="textMuted">
        Une seule app, aux couleurs de chaque ville : couleurs, police et icônes changent, les
        écrans restent les mêmes.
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
          title={`Revenir à ${buildBrand.cityName}`}
          onPress={resetActiveBrand}
        />
      ) : null}
      <Text variant="caption" color="textMuted">
        Démo : les adresses et les données restent celles de l’île de Montréal.
      </Text>
    </Screen>
  );
}
