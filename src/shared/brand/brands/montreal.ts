import type { Brand } from '../types';

// Default brand. Colors come from the montreal.ca style sheet. The montreal.ca font is proprietary,
// so the app uses Space Grotesk (open license), which renders the same on iOS and Android.
// Icons: Phosphor (outline, filled when active). The City's own icons stay available with set: 'city'.
// No City logo or coat of arms: the app is not an official City app.
export const montreal: Brand = {
  id: 'montreal',
  appName: 'InfoImmo',
  cityName: 'Montréal',
  tagline: {
    fr: 'Connais ta maison. Protège-la.',
    en: 'Know your home. Protect it.',
  },
  colors: {
    light: {
      primary: '#097D6C',
      primaryDark: '#075B4F',
      primarySoft: '#EEFAF8',
      accent: '#0CB097',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#0CB097',
      primaryDark: '#097D6C',
      primarySoft: '#0F2A26',
      accent: '#3FD1B8',
      onPrimary: '#0B0D12',
    },
  },
  font: {
    regular: 'SpaceGrotesk_400Regular',
    medium: 'SpaceGrotesk_500Medium',
    semibold: 'SpaceGrotesk_600SemiBold',
    bold: 'SpaceGrotesk_700Bold',
  },
  icons: { set: 'phosphor' },
  copy: {
    welcomeTitle: {
      fr: 'Connais ta maison. Protège-la.',
      en: 'Know your home. Protect it.',
    },
    welcomeBody: {
      fr: 'Cherche ton adresse pour voir le risque d’inondation, les permis et les gestes qui protègent ton sous-sol.',
      en: 'Search your address to see the flood risk, the permits and the steps that protect your basement.',
    },
    cityTabLabel: { fr: 'Ville', en: 'City' },
    cityIntro: {
      fr: 'Les secteurs où le plus de bâtiments à risque n’ont pas encore de clapet antiretour connu.',
      en: 'The areas where the most at-risk buildings have no known backwater valve yet.',
    },
  },
  programs: ['renoplex'],
  map: { latitude: 45.5017, longitude: -73.5673, latitudeDelta: 0.25, longitudeDelta: 0.25 },
  contact: { phone: '311', url: 'https://montreal.ca' },
};
