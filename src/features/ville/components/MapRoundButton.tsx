import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';

import { CITY } from '../cityColors';

export const MAP_BUTTON_SIZE = 56;
const BUTTON_BORDER = 3;
const ICON_SIZE = 24;

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  active?: boolean;
  expanded?: boolean;
  onPress: () => void;
};

/** Round control floating at the top right of the map, below the status bar. */
export function MapRoundButton({ icon, label, active = false, expanded, onPress }: Props) {
  const { spacing, radius } = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded }}
      onPress={onPress}
      style={{
        position: 'absolute',
        top: top + spacing.sm,
        right: spacing.lg,
        width: MAP_BUTTON_SIZE,
        height: MAP_BUTTON_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.pill,
        borderWidth: BUTTON_BORDER,
        borderColor: CITY.text,
        backgroundColor: active ? CITY.primary : CITY.surface,
      }}>
      <Ionicons name={icon} size={ICON_SIZE} color={active ? CITY.onPrimary : CITY.text} />
    </Pressable>
  );
}
