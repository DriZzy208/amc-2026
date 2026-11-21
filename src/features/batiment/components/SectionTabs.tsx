import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { BuildingSection } from '../types';

const SECTIONS: { id: BuildingSection; label: string }[] = [
  { id: 'summary', label: 'Résumé' },
  { id: 'history', label: 'Historique' },
  { id: 'plan', label: 'Plan d’action' },
];

/** Segmented control in the sheet's greens: the selected section on the dark brand green. */
export function SectionTabs({
  value,
  onChange,
}: {
  value: BuildingSection;
  onChange: (section: BuildingSection) => void;
}) {
  const { colors, spacing, radius } = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: colors.primarySoft,
        borderRadius: radius.lg,
        padding: spacing.xs,
      }}>
      {SECTIONS.map((section) => {
        const selected = section.id === value;
        return (
          <Pressable
            key={section.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(section.id)}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: spacing.sm,
              borderRadius: radius.md,
              backgroundColor: selected ? colors.primaryDark : 'transparent',
            }}>
            <Text bold={selected} color={selected ? 'onPrimary' : 'primaryDark'}>
              {section.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
