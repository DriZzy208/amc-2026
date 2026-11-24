import type { Brand } from '../types';

// Ville de Longueuil. Color from its graphic standards (guide des normes graphiques, 2023):
// official blue Pantone 293, #003DA7. Its typeface, Frutiger, is proprietary; the guide allows
// Gotham for display, whose open counterpart is Montserrat.
// No City logo or coat of arms: the app is not an official City app.
export const longueuil: Brand = {
  id: 'longueuil',
  appName: 'InfoImmo',
  cityName: 'Longueuil',
  tagline: {
    fr: 'Connais ta maison. Protège-la.',
    en: 'Know your home. Protect it.',
  },
  colors: {
    light: {
      primary: '#003DA7',
      primaryDark: '#002C7A',
      primarySoft: '#EAF0FB',
      accent: '#2F6FE0',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#6E9BFF',
      primaryDark: '#4A7AE6',
      primarySoft: '#0F1C38',
      accent: '#9DBBFF',
      onPrimary: '#0B0D12',
    },
  },
  font: {
    regular: 'Montserrat_400Regular',
    medium: 'Montserrat_500Medium',
    semibold: 'Montserrat_600SemiBold',
    bold: 'Montserrat_700Bold',
  },
  icons: { set: 'material' },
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
  programs: [],
  map: { latitude: 45.5312, longitude: -73.5181, latitudeDelta: 0.25, longitudeDelta: 0.25 },
  contact: { phone: '450 463-7311', url: 'https://www.longueuil.quebec' },
};
