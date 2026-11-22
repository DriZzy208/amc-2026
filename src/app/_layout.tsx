import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { QueryProvider } from '@/shared/api';
import { allBrandFontFiles, useRestoredBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';

// Keep the splash screen until the brand fonts are loaded and the brand switched on this phone
// (hidden /marque screen) is restored.
SplashScreen.preventAutoHideAsync();

// Every brand's fonts, so a switch on /marque needs no reload.
const FONT_FILES = allBrandFontFiles();

export default function RootLayout() {
  const { dark, colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const brandRestored = useRestoredBrand();
  const ready = (fontsLoaded || fontError !== null) && brandRestored;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  return (
    <QueryProvider>
      <ThemeProvider value={{ ...base, colors: { ...base.colors, primary: colors.primary } }}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="marque" options={{ presentation: 'modal', title: 'Marque' }} />
        </Stack>
      </ThemeProvider>
    </QueryProvider>
  );
}
