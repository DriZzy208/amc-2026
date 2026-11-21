import { Image } from 'expo-image';
import { View } from 'react-native';

import { useBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

const LOGO = require('@/assets/images/logo-mark.png');
const LOGO_SIZE = 120;

/** The app's logo, centered on the empty search screen, with its name and the brand's tagline. */
export function BrandMark() {
  const { spacing } = useTheme();
  const brand = useBrand();

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
      <Image
        source={LOGO}
        style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
        contentFit="contain"
        accessibilityLabel={`Logo ${brand.appName}`}
      />
      <Text variant="title" center>
        {brand.appName}
      </Text>
      <Text color="textMuted" center>
        {brand.tagline}
      </Text>
    </View>
  );
}
