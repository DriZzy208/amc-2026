// Semantic icon names: what the icon means, not which glyph draws it.
// A brand maps each name to a glyph of its icon set; Ionicons is the fallback for every name.
// Missing an icon? Add its name here and its Ionicons fallback in ../Icon.tsx.
export const ICON_NAMES = [
  'home',
  'search',
  'location',
  'map',
  'list',
  'rain',
  'flood',
  'basin',
  'house',
  'calendar',
  'document',
  'camera',
  'add',
  'check',
  'verified',
  'warning',
  'info',
  'chevron-right',
  'chevron-left',
  'close',
  'external-link',
  'phone',
  'money',
  'tool',
  'history',
  'share',
  'empty',
  'error',
] as const;

export type IconName = (typeof ICON_NAMES)[number];
