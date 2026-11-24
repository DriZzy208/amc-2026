import type { Brand } from '../types';

// Ville de Québec. Its logo is blue (Pantone 661), too close to Longueuil's blue for a side-by-side
// demo, so this brand uses the gold of the City's flag instead, with a deep gold that keeps white
// text readable (contrast 5.5:1). Serif type (Lora) for the historic capital.
// No City logo, flag or coat of arms: the app is not an official City app.
export const quebec: Brand = {
  id: 'quebec',
  appName: 'InfoImmo',
  cityName: 'Québec',
  tagline: {
    fr: 'Connais ta maison. Protège-la.',
    en: 'Know your home. Protect it.',
  },
  colors: {
    light: {
      primary: '#8A6100',
      primaryDark: '#664800',
      primarySoft: '#FBF5E6',
      accent: '#C9971C',
      onPrimary: '#FFFFFF',
    },
    dark: {
      primary: '#E3B53E',
      primaryDark: '#B8902A',
      primarySoft: '#2A2210',
      accent: '#F2CF6B',
      onPrimary: '#0B0D12',
    },
  },
  font: {
    regular: 'Lora_400Regular',
    medium: 'Lora_500Medium',
    semibold: 'Lora_600SemiBold',
    bold: 'Lora_700Bold',
  },
  icons: { set: 'feather' },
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
  map: { latitude: 46.8139, longitude: -71.208, latitudeDelta: 0.25, longitudeDelta: 0.25 },
  contact: { phone: '311', url: 'https://www.ville.quebec.qc.ca' },
};
