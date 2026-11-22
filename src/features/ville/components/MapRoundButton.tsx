import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';
import { Icon, type IconName } from '@/shared/ui';

import { CITY } from '../cityColors';

export const MAP_BUTTON_SIZE = 56;
const ICON_SIZE = 24;

type Props = {
  icon: IconName;
  label: string;
  active?: boolean;
  expanded?: boolean;
  onPress: () => void;
  /** Where the button sits. Defaults to the top right of the map, below the status bar. */
  placement?: { top: number; left?: number; right?: number };
};

/** Round control floating at the top right of the map, below the status bar. */
export function MapRoundButton({
  icon,
  label,
  active = false,
  expanded,
  onPress,
  placement,
}: Props) {
  const { spacing } = useTheme();
  const { top } = useSafeAreaInsets();

  return (
    <GlassView
      glassEffectStyle="regular"
      colorScheme="dark"
      tintColor={active ? CITY.primary : undefined}
      isInteractive
      style={{
        position: 'absolute',
        top: placement?.top ?? top + spacing.sm,
        ...(placement?.left !== undefined
          ? { left: placement.left }
          : { right: placement?.right ?? spacing.lg }),
        width: MAP_BUTTON_SIZE,
        height: MAP_BUTTON_SIZE,
        borderRadius: MAP_BUTTON_SIZE / 2,
        // Before iOS 26 the glass view is a plain view, so it needs its own surface.
        backgroundColor: isLiquidGlassAvailable()
          ? undefined
          : active
            ? CITY.primary
            : CITY.surface,
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded }}
        onPress={onPress}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {/* No `active` here: the gear stays an outline, even while its menu is open. */}
        <Icon name={icon} size={ICON_SIZE} color={active ? 'onPrimary' : 'text'} scheme="dark" />
      </Pressable>
    </GlassView>
  );
}
