import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { QueryProvider } from '@/shared/api';
import { brand, fontFilesFor } from '@/shared/brand';
import { useTheme } from '@/shared/theme';

// Keep the splash screen until the brand fonts are loaded (none for the system font).
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { dark, colors } = useTheme();
  const [fontsLoaded, fontError] = useFonts(fontFilesFor(brand.font));
  const ready = fontsLoaded || fontError !== null;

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
        </Stack>
      </ThemeProvider>
    </QueryProvider>
  );
}
