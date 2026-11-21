import { Pressable, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import type { BuildingSection } from '../types';

const SECTIONS: { id: BuildingSection; label: string }[] = [
  { id: 'summary', label: 'Résumé' },
  { id: 'history', label: 'Historique' },
  { id: 'plan', label: 'Plan d’action' },
];

/** Segmented control: quiet, so the content below stays the first thing the eye catches. */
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
        backgroundColor: colors.surfaceAlt,
        borderRadius: radius.md,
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
              borderRadius: radius.sm,
              backgroundColor: selected ? colors.background : 'transparent',
            }}>
            <Text bold={selected} color={selected ? 'text' : 'textMuted'}>
              {section.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
