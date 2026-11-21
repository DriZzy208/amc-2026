import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button } from '@/shared/ui';

import type { BuildingSection } from '../types';

const SECTIONS: { id: BuildingSection; label: string }[] = [
  { id: 'summary', label: 'Résumé' },
  { id: 'history', label: 'Historique' },
  { id: 'plan', label: 'Plan d’action' },
];

export function SectionTabs({
  value,
  onChange,
}: {
  value: BuildingSection;
  onChange: (section: BuildingSection) => void;
}) {
  const { spacing } = useTheme();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: spacing.sm }}>
      {SECTIONS.map((section) => (
        <Button
          key={section.id}
          title={section.label}
          variant={section.id === value ? 'primary' : 'secondary'}
          accessibilityState={{ selected: section.id === value }}
          onPress={() => onChange(section.id)}
          style={{ flexGrow: 1, paddingHorizontal: spacing.sm }}
        />
      ))}
    </View>
  );
}
