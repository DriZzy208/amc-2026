import { NativeTabs } from 'expo-router/native-tabs';

import { useBrand } from '@/shared/brand';
import { TABS } from '@/shared/config/tabs';
import { useTheme } from '@/shared/theme';

export default function TabsLayout() {
  const { colors } = useTheme();
  const brand = useBrand();

  return (
    // Keyed by brand: a switch on /marque remounts the tabs, so values read outside React
    // (such as the City map's palette) are drawn again with the new brand.
    <NativeTabs
      key={brand.id}
      backgroundColor={colors.background}
      tintColor={colors.primary}
      indicatorColor={colors.surfaceAlt}
      labelStyle={{ selected: { color: colors.text } }}>
      {TABS.map((tab) => (
        <NativeTabs.Trigger key={tab.route} name={tab.route}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
