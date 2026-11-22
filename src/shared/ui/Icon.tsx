import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

import { brand } from '@/shared/brand';
import { palette, useTheme, type ColorName } from '@/shared/theme';

import { MONTREAL_ICONS } from './icons/montreal';
import type { IconName } from './icons/names';
import { PHOSPHOR_ICONS } from './icons/phosphor';

type IoniconName = keyof typeof Ionicons.glyphMap;

// Fallback for every semantic name, and the glyphs of the 'ionicons' set.
const IONICONS: Record<IconName, IoniconName> = {
  home: 'home-outline',
  search: 'search-outline',
  location: 'location-outline',
  map: 'map-outline',
  list: 'list-outline',
  rain: 'rainy-outline',
  flood: 'water-outline',
  basin: 'trending-down-outline',
  house: 'business-outline',
  calendar: 'calendar-outline',
  document: 'document-text-outline',
  camera: 'camera-outline',
  add: 'add',
  check: 'checkmark',
  verified: 'checkmark-circle-outline',
  warning: 'warning-outline',
  info: 'information-circle-outline',
  help: 'help',
  'chevron-right': 'chevron-forward',
  'chevron-left': 'chevron-back',
  close: 'close',
  'external-link': 'open-outline',
  phone: 'call-outline',
  money: 'cash-outline',
  tool: 'construct-outline',
  history: 'time-outline',
  share: 'share-outline',
  empty: 'file-tray-outline',
  error: 'alert-circle-outline',
  delete: 'trash-outline',
  filter: 'options',
  settings: 'settings-outline',
  checkbox: 'square-outline',
  'checkbox-checked': 'checkbox',
  offline: 'cloud-offline-outline',
  shield: 'shield-checkmark-outline',
  heat: 'thermometer-outline',
  storm: 'thunderstorm-outline',
  drought: 'sunny-outline',
  pipe: 'water-outline',
  ground: 'layers-outline',
  contamination: 'flask-outline',
  'backflow-valve': 'construct-outline',
  'sump-pump': 'cog-outline',
  barrier: 'shield-outline',
  drain: 'water-outline',
  diagnosis: 'clipboard-outline',
  'arrow-right': 'arrow-forward',
};

export type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorName;
  // Forces one palette, for screens drawn in a fixed scheme (the City map is always dark).
  scheme?: 'light' | 'dark';
  // Selected state (active tab, pressed filter): Phosphor draws the filled glyph. Other sets ignore it.
  active?: boolean;
};

/** Brand icon by semantic name: Phosphor, the City's SVG icons, or Ionicons when the set lacks the name. */
export function Icon({ name, size = 24, color = 'text', scheme, active = false }: IconProps) {
  const { colors } = useTheme();
  const tint = (scheme ? palette[scheme] : colors)[color];
  // An override names another glyph of the set: a semantic name of icons/phosphor.ts or
  // icons/montreal.ts, or an Ionicons name.
  const override = brand.icons.overrides?.[name];

  if (brand.icons.set === 'phosphor') {
    const Glyph = PHOSPHOR_ICONS[(override as IconName) ?? name] ?? PHOSPHOR_ICONS[name];
    return <Glyph size={size} color={tint} weight={active ? 'fill' : 'regular'} />;
  }
  const paths =
    brand.icons.set === 'city' ? MONTREAL_ICONS[(override as IconName) ?? name] : undefined;

  if (paths) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill={tint}>
        {paths.map((path, index) => (
          <Path key={index} d={path.d} fillRule={path.fillRule} clipRule={path.fillRule} />
        ))}
      </Svg>
    );
  }
  const glyph =
    override && override in Ionicons.glyphMap ? (override as IoniconName) : IONICONS[name];
  return <Ionicons name={glyph} size={size} color={tint} />;
}
