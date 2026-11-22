import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Lora_400Regular } from '@expo-google-fonts/lora/400Regular';
import { Lora_500Medium } from '@expo-google-fonts/lora/500Medium';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold';
import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';

import { BRANDS } from './registry';
import type { BrandFont } from './types';

// Font files by family name. Kept out of brands/*.ts because app.config.ts reads those with Node,
// which cannot require a .ttf.
const FONT_FILES: Record<string, number> = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Lora_400Regular,
  Lora_500Medium,
  Lora_600SemiBold,
  Lora_700Bold,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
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
    else
      console.warn(
        `Police « ${family} » absente de shared/brand/fonts.ts, police système utilisée.`,
      );
  }
  return files;
}

/** The files of every registered brand, loaded at startup so the brand can switch at runtime. */
export function allBrandFontFiles(): Record<string, number> {
  return Object.values(BRANDS).reduce<Record<string, number>>(
    (files, item) => ({ ...files, ...fontFilesFor(item.font) }),
    {},
  );
}
