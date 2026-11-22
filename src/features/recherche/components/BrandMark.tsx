import { Image } from 'expo-image';
import { View } from 'react-native';

import { useBrand } from '@/shared/brand';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

const LOGO = require('@/assets/images/logo-mark.png');
const LOGO_SIZE = 96;

/** The app's logo and name, above the search field on the idle search screen. */
export function BrandMark() {
  const { spacing } = useTheme();
  const brand = useBrand();

  return (
    <View style={{ alignItems: 'center', gap: spacing.md }}>
      <Image
        source={LOGO}
        style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
        contentFit="contain"
        accessibilityLabel={`Logo ${brand.appName}`}
      />
      <Text variant="title" center>
        {brand.appName}
      </Text>
    </View>
  );
}
