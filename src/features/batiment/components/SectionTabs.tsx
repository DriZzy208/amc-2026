import { useEffect, useState } from 'react';
import { Animated, Pressable, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';
import { t, type Localized } from '@/shared/i18n';

import type { BuildingSection } from '../types';

const SECTIONS: { id: BuildingSection; label: Localized }[] = [
  { id: 'summary', label: { fr: 'Résumé', en: 'Summary' } },
  { id: 'history', label: { fr: 'Historique', en: 'History' } },
  { id: 'plan', label: { fr: 'Plan d’action', en: 'Action plan' } },
];

/** Segmented control: the selected section is a white outlined button with green text, City style, that slides. */
export function SectionTabs({
  value,
  onChange,
}: {
  value: BuildingSection;
  onChange: (section: BuildingSection) => void;
}) {
  const { colors, spacing, radius } = useTheme();
  const [width, setWidth] = useState(0);
  const index = SECTIONS.findIndex((section) => section.id === value);
  const [position] = useState(() => new Animated.Value(index));

  useEffect(() => {
    Animated.spring(position, {
      toValue: index,
      useNativeDriver: true,
      speed: 18,
      bounciness: 6,
    }).start();
  }, [index, position]);

  const segment = (width - spacing.xs * 2) / SECTIONS.length;

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surfaceAlt,
        borderRadius: radius.md,
        padding: spacing.xs,
      }}>
      {width > 0 ? (
        <Animated.View
          style={{
            position: 'absolute',
            top: spacing.xs,
            bottom: spacing.xs,
            left: spacing.xs,
            width: segment,
            // Concentric with the bar: its radius minus the padding between them.
            borderRadius: radius.md - spacing.xs,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            transform: [{ translateX: Animated.multiply(position, segment) }],
          }}
        />
      ) : null}
      {SECTIONS.map((section) => {
        const selected = section.id === value;
        return (
          <Pressable
            key={section.id}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(section.id)}
            style={{ flex: 1, alignItems: 'center', paddingVertical: spacing.sm }}>
            <Text bold={selected} color={selected ? 'primary' : 'textMuted'}>
              {t(section.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
