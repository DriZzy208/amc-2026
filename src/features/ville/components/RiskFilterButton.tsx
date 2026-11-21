import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { CITY } from '../cityColors';
import type { RiskFilter } from '../sector';
import { MAP_BUTTON_SIZE, MapRoundButton } from './MapRoundButton';

const ICON_SIZE = 24;
const OPTION_HEIGHT = 48;
const MENU_WIDTH = 176;
const DOT_SIZE = 12;

const OPTIONS: { value: RiskFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'danger', label: 'Élevé' },
  { value: 'warning', label: 'Moyen' },
  { value: 'success', label: 'Faible' },
];

type Props = {
  value: RiskFilter;
  onChange: (value: RiskFilter) => void;
};

/** Floats over the map, below the status bar. */
export function RiskFilterButton({ value, onChange }: Props) {
  const { spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const top = insets.top + spacing.sm;

  return (
    <>
      {open ? (
        <Pressable
          accessibilityLabel="Fermer les filtres"
          onPress={() => setOpen(false)}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <MapRoundButton
        icon="options"
        label="Filtrer par risque"
        active={value !== 'all'}
        expanded={open}
        onPress={() => setOpen((current) => !current)}
      />
      {open ? (
        <View
          style={{
            position: 'absolute',
            top: top + MAP_BUTTON_SIZE + spacing.sm,
            right: spacing.lg,
            width: MENU_WIDTH,
            overflow: 'hidden',
            borderRadius: radius.md,
            backgroundColor: CITY.surface,
          }}>
          {OPTIONS.map((option) => {
            const selected = option.value === value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                style={({ pressed }) => ({
                  height: OPTION_HEIGHT,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.sm,
                  paddingHorizontal: spacing.lg,
                  backgroundColor: pressed ? CITY.surfaceAlt : 'transparent',
                })}>
                <View
                  style={{
                    width: DOT_SIZE,
                    height: DOT_SIZE,
                    borderRadius: radius.pill,
                    backgroundColor: option.value === 'all' ? CITY.textMuted : CITY[option.value],
                  }}
                />
                <Text bold={selected} style={{ flex: 1, color: CITY.text }}>
                  {option.label}
                </Text>
                {selected ? <Ionicons name="checkmark" size={ICON_SIZE} color={CITY.text} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </>
  );
}
