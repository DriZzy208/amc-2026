import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { QueryProvider } from '@/shared/api';
import { allBrandFontFiles, useRestoredBrand } from '@/shared/brand';
import { t, useLocale, useRestoredLocale } from '@/shared/i18n';
import { useTheme } from '@/shared/theme';

// Keep the splash screen until the brand fonts are loaded and the brand (hidden /marque screen)
// and language chosen on this phone are restored.
SplashScreen.preventAutoHideAsync();

// Every brand's fonts, so a switch on /marque needs no reload.
const FONT_FILES = allBrandFontFiles();

export default function RootLayout() {
  const { dark, colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const brandRestored = useRestoredBrand();
  const localeRestored = useRestoredLocale();
  const locale = useLocale();
  const ready = (fontsLoaded || fontError !== null) && brandRestored && localeRestored;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <QueryProvider>
      {/* Keyed by language: a switch remounts every screen, so all texts are drawn again. */}
      <ThemeProvider
        key={locale}
        value={{ ...base, colors: { ...base.colors, primary: colors.primary } }}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="marque"
            options={{ presentation: 'modal', title: t('Marque', 'Brand') }}
          />
        </Stack>
      </ThemeProvider>
    </QueryProvider>
  );
}
