import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { BRAND_SCREEN } from '@/features/marque';

import { useBrand, wordmarkFor } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

const LOGO = require('@/assets/images/logo-mark.png');
const LOGO_SIZE = 96;

/** The app's logo and name, above the search field on the idle search screen. */
export function BrandMark() {
  const { colors, fontSize, spacing } = useTheme();
  const brand = useBrand();
  const wordmark = wordmarkFor(brand.id);

  return (
    <View style={{ alignItems: 'center', gap: spacing.md }}>
      {/* Hidden for the white-label demo: a long press on the logo opens the brand screen. */}
      <Pressable onLongPress={() => router.push(BRAND_SCREEN)} delayLongPress={800}>
        <Image
          source={LOGO}
          style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
          contentFit="contain"
          tintColor={colors.primary}
          accessibilityLabel={t(`Logo ${brand.appName}`, `${brand.appName} logo`)}
        />
      </Pressable>
      {wordmark ? (
        <Image
          source={wordmark.source}
          style={{ height: fontSize.title, width: fontSize.title * wordmark.aspectRatio }}
          contentFit="contain"
          tintColor={colors.primary}
          accessibilityLabel={brand.appName}
        />
      ) : (
        <Text variant="title" color="primary" center>
          {brand.appName}
        </Text>
      )}
    </View>
  );
}
