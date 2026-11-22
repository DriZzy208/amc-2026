import { useState } from 'react';
import { View } from 'react-native';

import type { ColorName } from '@/shared/theme';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { TABULAR } from '../tabular';
import { StatIllustration, drawnWidth, type StatIllustrationName } from './StatIllustration';
import { TintedCard } from './TintedCard';

// Fixed height: aspectRatio with flexGrow left the grid reserving extra space below the cards.
const CARD_HEIGHT = 108;
const ILLUSTRATION_SIZE = 76;
// On narrower phones (Pro, not Max) the drawing shrinks with the tile so it leaves room for the text.
const ILLUSTRATION_SHARE = 0.55;
// Wide drawings (crane, land, floor plan) are a bit smaller to keep the same visual weight.
const SIZES: Partial<Record<StatIllustrationName, number>> = { crane: 70, land: 68, footprint: 68 };
// Up to this many characters (a year, a count) the value keeps the display size.
const SHORT_VALUE = 4;

/** A key figure of the building, half of a row: a colored card with the label, big value, and a shaded drawing in the bottom right corner. */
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
  const [width, setWidth] = useState(0);
  const fullSize = SIZES[illustration] ?? ILLUSTRATION_SIZE;
  const size = width > 0 ? Math.min(fullSize, Math.round(width * ILLUSTRATION_SHARE)) : fullSize;
  // The drawing's box starts this far from the content's right edge: keep the value clear of it.
  const valueInset = drawnWidth(illustration, size) + spacing.md - spacing.lg + spacing.sm;

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={{ flex: 1, height: CARD_HEIGHT }}>
      <TintedCard color={tint} hexagon={false} style={{ flex: 1 }}>
        {/* Every drawing rests on the same base line, the same distance from the right edge. */}
        <View style={{ position: 'absolute', right: spacing.md, bottom: spacing.sm }}>
          <StatIllustration name={illustration} size={size} surface={tint} />
        </View>
        <Text color={ink} style={{ opacity: 0.85 * dim }}>
          {label}
        </Text>
        {/* A word gets a smaller size than a number, on the same baseline: the empty display-size text sets it. */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'baseline',
            marginRight: valueInset,
            gap: spacing.xs,
          }}>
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
    </View>
  );
}
