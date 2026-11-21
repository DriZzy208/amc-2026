import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';

import type { BrandFont } from './types';

// Font files by family name. Kept out of brands/*.ts because app.config.ts reads those with Node,
// which cannot require a .ttf. Only the families the active brand names are loaded.
const FONT_FILES: Record<string, number> = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
};

/** The files to load with expo-font for a brand font ({} for the system font). */
export function fontFilesFor(font: BrandFont): Record<string, number> {
  const files: Record<string, number> = {};
  for (const family of Object.values(font)) {
    if (!family) continue;
    const file = FONT_FILES[family];
    if (file) files[family] = file;
    else console.warn(`Police « ${family} » absente de shared/brand/fonts.ts, police système utilisée.`);
  }
  return files;
}
