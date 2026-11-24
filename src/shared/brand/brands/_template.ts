import type { Brand } from '../types';

// Template for a new brand (not registered). To add a city:
// 1. copy this file to brands/<city>.ts and rename the export;
// 2. fill every TODO;
// 3. add one line in registry.ts (import with the .ts extension, like montreal);
// 4. set EXPO_PUBLIC_BRAND=<city> in .env.local.
// See docs/BRANDING.md.
export const template: Brand = {
  id: 'TODO', // same as the file name and the registry key, e.g. 'laval'
  appName: 'InfoImmo', // TODO: name under the icon on the phone
  cityName: 'TODO', // e.g. 'Laval'
  tagline: { fr: 'TODO', en: 'TODO' }, // one short sentence
  colors: {
    // TODO: brand colors only. Neutrals and the risk scale are fixed for every brand.
    light: {
      primary: '#000000', // buttons, links, active tab
      primaryDark: '#000000', // pressed state
      primarySoft: '#000000', // light tinted background
      accent: '#000000', // secondary highlight
      onPrimary: '#FFFFFF', // text on primary, contrast ≥ 4.5:1
    },
    dark: {
      primary: '#000000',
      primaryDark: '#000000',
      primarySoft: '#000000',
      accent: '#000000',
      onPrimary: '#000000',
    },
  },
  // TODO: {} keeps the system font. Space Grotesk, Inter, Montserrat and Lora are already bundled:
  // { regular: 'SpaceGrotesk_400Regular', medium: 'SpaceGrotesk_500Medium', semibold: 'SpaceGrotesk_600SemiBold', bold: 'SpaceGrotesk_700Bold' }
  // { regular: 'Inter_400Regular', medium: 'Inter_500Medium', semibold: 'Inter_600SemiBold', bold: 'Inter_700Bold' }
  // Another font: add its files in shared/brand/fonts.ts first.
  font: {},
  // TODO: 'phosphor', 'ionicons', 'material', 'feather', or 'city' (the City of Montréal's icons)
  icons: { set: 'phosphor' },
  copy: {
    welcomeTitle: { fr: 'TODO', en: 'TODO' }, // 2 sentences max
    welcomeBody: { fr: 'TODO', en: 'TODO' }, // 2 sentences max
    cityTabLabel: { fr: 'Ville', en: 'City' }, // TODO: label of the City tab
    cityIntro: { fr: 'TODO', en: 'TODO' }, // 2 sentences max
  },
  programs: [], // TODO: local programs, on top of the Québec-wide ones
  map: { latitude: 0, longitude: 0, latitudeDelta: 0.25, longitudeDelta: 0.25 }, // TODO: city center
  contact: { phone: 'TODO', url: 'https://TODO' },
};
