import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { CITY } from '../cityColors';
import type { RiskFilter } from '../sector';
import { MAP_BUTTON_SIZE, MapRoundButton } from './MapRoundButton';

const ICON_SIZE = 24;
const OPTION_HEIGHT = 44;
const MENU_WIDTH = 176;
const DOT_SIZE = 12;

const OPTIONS: { value: RiskFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'danger', label: 'Élevé' },
  { value: 'warning', label: 'Moyen' },
  { value: 'success', label: 'Faible' },
  { value: 'none', label: 'Aucun' },
];

function dotColor(value: RiskFilter): string {
  if (value === 'all') return CITY.textMuted;
  return value === 'none' ? CITY.risk0 : CITY[value];
}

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
        icon="settings"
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
                    backgroundColor: dotColor(option.value),
                  }}
                />
                <Text bold={selected} style={{ flex: 1, color: CITY.text }}>
                  {option.label}
                </Text>
                {selected ? (
                  <Icon name="check" size={ICON_SIZE} color="text" scheme="dark" />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </>
  );
}
