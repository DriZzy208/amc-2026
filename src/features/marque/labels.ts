import type { Brand } from '@/shared/brand';

const ICON_SET_LABELS: Record<Brand['icons']['set'], string> = {
  phosphor: 'Phosphor',
  city: 'Ville de Montréal',
  ionicons: 'Ionicons',
  material: 'Material',
  feather: 'Feather',
};

/** Readable family name of a brand font: 'SpaceGrotesk_400Regular' -> 'Space Grotesk'. */
export function fontLabel(brand: Brand): string {
  const family = brand.font.regular?.split('_')[0];
  if (!family) return 'Police système';
  return family.replace(/([a-z])([A-Z])/g, '$1 $2');
}

export function iconSetLabel(brand: Brand): string {
  return ICON_SET_LABELS[brand.icons.set];
}
