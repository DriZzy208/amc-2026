import {
  Button,
  Divider,
  Host,
  HStack,
  Image,
  Menu,
  Picker,
  Section,
  Text as SwiftText,
} from '@expo/ui/swift-ui';
import { disabled, font, foregroundStyle, tag } from '@expo/ui/swift-ui/modifiers';
import { useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, useWindowDimensions, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { CITY } from '../cityColors';
import { OptionMenu } from './OptionMenu';

const CHEVRON_SIZE = 16;
const NATIVE_CHEVRON_SIZE = 12;

export type Option<T extends string> = { id: T; label: string; available: boolean };

type Props<T extends string> = {
  /** What is being chosen, for screen readers: "Critère", "Mesure". */
  name: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Color of the label and its chevron, from the City palette. */
  tone: 'onPrimary' | 'text';
};

/** A label with a chevron that opens a list of choices. iOS opens the system menu (liquid glass on iOS 26). */
export function OptionPicker<T extends string>(props: Props<T>) {
  return Platform.OS === 'ios' ? <NativePicker {...props} /> : <FallbackPicker {...props} />;
}

function NativePicker<T extends string>({ options, value, onChange, tone }: Props<T>) {
  const color = CITY[tone];
  const { spacing, fontSize } = useTheme();
  const available = options.filter((option) => option.available);
  const missing = options.filter((option) => !option.available);
  const label = options.find((option) => option.id === value)?.label ?? '';

  return (
    <Host matchContents colorScheme="dark" alignment="trailing">
      <Menu
        label={
          <HStack spacing={spacing.xs}>
            <SwiftText
              modifiers={[font({ size: fontSize.body, weight: 'bold' }), foregroundStyle(color)]}>
              {label}
            </SwiftText>
            <Image systemName="chevron.down" size={NATIVE_CHEVRON_SIZE} color={color} />
          </HStack>
        }>
        <Picker selection={value} onSelectionChange={(selection: T) => onChange(selection)}>
          {available.map((option) => (
            <SwiftText key={option.id} modifiers={[tag(option.id)]}>
              {option.label}
            </SwiftText>
          ))}
        </Picker>
        {missing.length > 0 ? (
          <>
            <Divider />
            <Section title="Non évalué">
              {missing.map((option) => (
                <Button key={option.id} label={option.label} modifiers={[disabled()]} />
              ))}
            </Section>
          </>
        ) : null}
      </Menu>
    </Host>
  );
}

/** Android: the same choices in a menu drawn by the app. */
function FallbackPicker<T extends string>({ name, options, value, onChange, tone }: Props<T>) {
  const { spacing } = useTheme();
  const { width } = useWindowDimensions();
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<{ top: number; right: number } | null>(null);
  const label = options.find((option) => option.id === value)?.label ?? '';

  function openMenu() {
    triggerRef.current?.measureInWindow((x, y, w, h) =>
      // Below the bar: the trigger sits in its middle, about half a bar above its bottom edge.
      setAnchor({ top: y + h + spacing.xl, right: width - (x + w) }),
    );
  }

  return (
    <View ref={triggerRef}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name} : ${label}`}
        accessibilityState={{ expanded: anchor !== null }}
        onPress={openMenu}
        hitSlop={spacing.sm}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
        <Text bold style={{ color: CITY[tone] }}>
          {label}
        </Text>
        {/* The icon set has no down chevron: the right one, turned. */}
        <View style={{ transform: [{ rotate: '90deg' }] }}>
          <Icon name="chevron-right" size={CHEVRON_SIZE} color={tone} scheme="dark" />
        </View>
      </Pressable>
      <OptionMenu
        anchor={anchor}
        options={options}
        value={value}
        onChange={onChange}
        onClose={() => setAnchor(null)}
      />
    </View>
  );
}
