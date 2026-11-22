import { Host, Image } from '@expo/ui/swift-ui';
import {
  accessibilityAddTraits,
  accessibilityLabel,
  frame,
  glassEffect,
  onTapGesture,
} from '@expo/ui/swift-ui/modifiers';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Platform, Pressable } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme';
import { Icon, type IconName } from '@/shared/ui';

import { CITY } from '../cityColors';

export const MAP_BUTTON_SIZE = 56;
const ICON_SIZE = 24;
const NATIVE_ICON_SIZE = 20;

// System glyphs for the native button. An icon missing here falls back to the drawn button.
const SF_SYMBOLS: Partial<Record<IconName, SFSymbol>> = {
  help: 'questionmark',
  close: 'xmark',
  settings: 'gearshape',
};

type Props = {
  icon: IconName;
  label: string;
  active?: boolean;
  expanded?: boolean;
  onPress: () => void;
};

/** Round control floating at the top right of the map, below the status bar. */
export function MapRoundButton({ icon, label, active = false, expanded, onPress }: Props) {
  const { spacing } = useTheme();
  const { top } = useSafeAreaInsets();
  const symbol = SF_SYMBOLS[icon];

  // iOS 26: a real SwiftUI liquid glass button, which reacts to the finger like the system ones.
  if (Platform.OS === 'ios' && isLiquidGlassAvailable() && symbol) {
    return (
      <Host
        colorScheme="dark"
        style={{
          position: 'absolute',
          top: top + spacing.sm,
          right: spacing.lg,
          width: MAP_BUTTON_SIZE,
          height: MAP_BUTTON_SIZE,
        }}>
        <Image
          systemName={symbol}
          size={NATIVE_ICON_SIZE}
          color={active ? CITY.onPrimary : CITY.text}
          modifiers={[
            frame({ width: MAP_BUTTON_SIZE, height: MAP_BUTTON_SIZE }),
            glassEffect({
              glass: {
                variant: 'regular',
                interactive: true,
                tint: active ? CITY.primary : undefined,
              },
              shape: 'circle',
            }),
            onTapGesture(onPress),
            accessibilityLabel(label),
            accessibilityAddTraits(['isButton']),
          ]}
        />
      </Host>
    );
  }

  return (
    // The Pressable is the outer view: an interactive glass view keeps the touches on a device.
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded }}
      onPress={onPress}
      hitSlop={spacing.sm}
      style={{
        position: 'absolute',
        top: top + spacing.sm,
        right: spacing.lg,
        width: MAP_BUTTON_SIZE,
        height: MAP_BUTTON_SIZE,
      }}>
      {({ pressed }) => (
        <GlassView
          pointerEvents="none"
          glassEffectStyle="regular"
          colorScheme="dark"
          tintColor={active ? CITY.primary : undefined}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: MAP_BUTTON_SIZE / 2,
            opacity: pressed ? 0.7 : 1,
            // Before iOS 26 the glass view is a plain view, so it needs its own surface.
            backgroundColor: isLiquidGlassAvailable()
              ? undefined
              : active
                ? CITY.primary
                : CITY.surface,
          }}>
          {/* No `active` here: the gear stays an outline, even while its menu is open. */}
          <Icon name={icon} size={ICON_SIZE} color={active ? 'onPrimary' : 'text'} scheme="dark" />
        </GlassView>
      )}
    </Pressable>
  );
}
