import type { Brand } from '../types';

// Default brand. Colors come from the montreal.ca style sheet. The montreal.ca font is proprietary,
// so the app uses Space Grotesk (open license), which renders the same on iOS and Android.
// Icons: Phosphor (outline, filled when active). The City's own icons stay available with set: 'city'.
// No City logo or coat of arms: the app is not an official City app.
export const montreal: Brand = {
  id: 'montreal',
  appName: 'Carnet Maison',
  cityName: 'Montréal',
  tagline: 'Connais ta maison. Protège-la.',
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
    welcomeTitle: 'Connais ta maison. Protège-la.',
    welcomeBody:
      'Cherche ton adresse pour voir le risque d’inondation, les permis et les gestes qui protègent ton sous-sol.',
    cityTabLabel: 'Ville',
    cityIntro:
      'Les secteurs où le plus de bâtiments à risque n’ont pas encore de clapet antiretour connu.',
  },
  programs: ['renoplex'],
  map: { latitude: 45.5017, longitude: -73.5673, latitudeDelta: 0.25, longitudeDelta: 0.25 },
  contact: { phone: '311', url: 'https://montreal.ca' },
};
