import type { ConfigContext, ExpoConfig } from 'expo/config';

// Extends app.json with values read from the environment (.env.local).
// Android needs a Google Maps key for react-native-maps in a standalone build (APK).
// iOS uses Apple Maps and needs no key. Expo Go works without it.
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? 'AMC 2026',
  slug: config.slug ?? 'amc-2026',
  android: {
    ...config.android,
    config: {
      ...config.android?.config,
      googleMaps: { apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY },
    },
  },
});
