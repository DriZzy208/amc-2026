import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { CITY } from '../cityColors';
import type { Option } from './OptionPicker';
import { withAlpha } from '../sector';

const MENU_WIDTH = 208;
const OPTION_HEIGHT = 48;
const ICON_SIZE = 20;

type Props<T extends string> = {
  /** Where the menu opens, in window coordinates. Null keeps it closed. */
  anchor: { top: number; right: number } | null;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  onClose: () => void;
};

/** Dropdown drawn by the app, for Android. iOS uses the system menu. */
export function OptionMenu<T extends string>({
  anchor,
  options,
  value,
  onChange,
  onClose,
}: Props<T>) {
  const { spacing, radius } = useTheme();

  return (
    <Modal transparent visible={anchor !== null} animationType="fade" onRequestClose={onClose}>
      <Pressable
        accessibilityLabel="Fermer le menu"
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      {anchor ? (
        <View
          style={{
            position: 'absolute',
            top: anchor.top,
            right: anchor.right,
            width: MENU_WIDTH,
            overflow: 'hidden',
            borderRadius: radius.lg,
            paddingVertical: spacing.xs,
            backgroundColor: CITY.surfaceAlt,
          }}>
          {options.map((option) => {
            const selected = option.id === value;
            return (
              <Pressable
                key={option.id}
                disabled={!option.available}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: !option.available }}
                onPress={() => {
                  onChange(option.id);
                  onClose();
                }}
                style={({ pressed }) => ({
                  minHeight: OPTION_HEIGHT,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: spacing.sm,
                  paddingHorizontal: spacing.lg,
                  backgroundColor: pressed ? withAlpha(CITY.text, '14') : undefined,
                })}>
                <View style={{ flex: 1 }}>
                  <Text
                    bold={selected}
                    style={{ color: option.available ? CITY.text : CITY.textMuted }}>
                    {option.label}
                  </Text>
                  {option.available ? null : (
                    <Text variant="caption" style={{ color: CITY.textMuted }}>
                      Non évalué
                    </Text>
                  )}
                </View>
                {selected ? (
                  <Icon name="check" size={ICON_SIZE} color="text" scheme="dark" />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </Modal>
  );
}
