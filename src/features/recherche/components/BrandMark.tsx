import { Image } from 'expo-image';
import { View } from 'react-native';

import { useBrand, wordmarkFor } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

const LOGO = require('@/assets/images/logo-mark.png');
const LOGO_SIZE = 96;

/** The app's logo and name, above the search field on the idle search screen. */
export function BrandMark() {
  const { colors, fontSize, spacing } = useTheme();
  const brand = useBrand();
  const wordmark = wordmarkFor(brand.id);

  return (
    <View style={{ alignItems: 'center', gap: spacing.md }}>
      <Image
        source={LOGO}
        style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
        contentFit="contain"
        tintColor={colors.primary}
        accessibilityLabel={`Logo ${brand.appName}`}
      />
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
