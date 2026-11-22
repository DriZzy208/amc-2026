import type { Brand } from '../types';

// Ville de Laval. Colors from its signage standards (guide de normes signalétiques v6, 2025):
// logo blue Pantone 2728 C #0054A6 and magenta Pantone 248 C #A81B8D. Montréal, Longueuil and
// Québec are blue or green, so Laval leads with its magenta and keeps its blue as accent.
// Its typeface, Graphik, is proprietary: Inter is the closest open grotesk.
// No City logo or coat of arms: the app is not an official City app.
export const laval: Brand = {
  id: 'laval',
  appName: 'InfoImmo',
  cityName: 'Laval',
  tagline: 'Connais ta maison. Protège-la.',
  colors: {
    light: {
      primary: '#A81B8D',
      primaryDark: '#7E1469',
      primarySoft: '#FBEEF8',
      accent: '#0054A6',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#E879CF',
      primaryDark: '#C24FA8',
      primarySoft: '#2E1029',
      accent: '#6E9BFF',
      onPrimary: '#0B0D12',
    },
  },
  font: {
    regular: 'Inter_400Regular',
    medium: 'Inter_500Medium',
    semibold: 'Inter_600SemiBold',
    bold: 'Inter_700Bold',
  },
  icons: { set: 'ionicons' },
  copy: {
    welcomeTitle: 'Connais ta maison. Protège-la.',
    welcomeBody:
      'Cherche ton adresse pour voir le risque d’inondation, les permis et les gestes qui protègent ton sous-sol.',
    cityTabLabel: 'Ville',
    cityIntro:
      'Les secteurs où le plus de bâtiments à risque n’ont pas encore de clapet antiretour connu.',
  },
  programs: [],
  map: { latitude: 45.6066, longitude: -73.7124, latitudeDelta: 0.25, longitudeDelta: 0.25 },
  contact: { phone: '311', url: 'https://www.laval.ca' },
};
