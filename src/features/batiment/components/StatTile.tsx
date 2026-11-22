import { View } from 'react-native';

import type { ColorName } from '@/shared/theme';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { TABULAR } from '../tabular';
import { StatIllustration, type StatIllustrationName } from './StatIllustration';
import { TintedCard } from './TintedCard';

// Fixed height: aspectRatio with flexGrow left the grid reserving extra space below the cards.
const CARD_HEIGHT = 108;
const ILLUSTRATION_SIZE = 104;
// Per-drawing tweaks: the crane is the tallest; the crane and building sit further from the edge so they are not cut.
const SIZES: Partial<Record<StatIllustrationName, number>> = { crane: 92 };
// Room kept on the right of the value so it never runs under the drawing.
const VALUE_INSET = 56;
// Up to this many characters (a year, a count) the value keeps the display size.
const SHORT_VALUE = 4;

/** A key figure of the building on a square colored card: label, big value, and a shaded drawing in the bottom right corner. */
export function StatTile({
  label,
  value,
  illustration,
  tint,
}: {
  label: string;
  value: string;
  illustration: StatIllustrationName;
  tint: ColorName;
}) {
  const { spacing, dark } = useTheme();
  // White on the card in both schemes: in dark mode onPrimary turns dark.
  const ink = dark ? 'text' : 'onPrimary';
  // A bit less bright than pure white on the dark card.
  const dim = dark ? 0.9 : 1;

  return (
    <TintedCard
      color={tint}
      hexagon={false}
      style={{ flexGrow: 1, flexBasis: '40%', height: CARD_HEIGHT }}>
      {/* Cropped by the card's bottom edge, like an object sitting in it. */}
      <View
        style={{
          position: 'absolute',
          right:
            illustration === 'crane'
              ? spacing.lg
              : illustration === 'building'
                ? spacing.md
                : -spacing.sm,
          bottom: illustration === 'crane' ? spacing.xs : -spacing.sm,
        }}>
        <StatIllustration name={illustration} size={SIZES[illustration] ?? ILLUSTRATION_SIZE} />
      </View>
      <Text color={ink} style={{ opacity: 0.85 * dim }}>
        {label}
      </Text>
      {/* A word gets a smaller size than a number, on the same baseline: the empty display-size text sets it. */}
      <View style={{ flexDirection: 'row', alignItems: 'baseline', marginRight: VALUE_INSET }}>
        <Text variant="display" style={{ width: 0 }}>
          {' '}
        </Text>
        <Text
          variant={value.length > SHORT_VALUE ? 'title' : 'display'}
          color={ink}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[TABULAR, { flexShrink: 1, opacity: dim }]}>
          {value}
        </Text>
      </View>
    </TintedCard>
  );
}
