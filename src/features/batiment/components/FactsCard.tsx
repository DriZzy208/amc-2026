import { View } from 'react-native';

import type { RiskLevel } from '@/shared/domain';
import { useTheme, type ColorName } from '@/shared/theme';
import { Text, type IconName } from '@/shared/ui';

import { RiskRow } from './RiskRow';
import { TintedCard } from './TintedCard';

// Share of the brand color over white on the light card.
const LIGHT_TINT = 0.08;

export type Fact = {
  icon: IconName;
  label: string;
  level?: RiskLevel | null;
  value?: string;
  detail?: string;
};

/**
 * A titled card of facts, one RiskRow each, laid out like the flood card.
 * Solid: brand color with white text. Light: white tinted with the brand color, so the risk colors stand out.
 * Soft: white outlined card (facts outside the score).
 */
export function FactsCard({
  title,
  caption,
  facts,
  tone = 'solid',
  accessory,
}: {
  title: string;
  caption?: string;
  facts: Fact[];
  tone?: 'solid' | 'light' | 'soft';
  /** Decoration drawn under the content; it places itself (absolute) and the card crops it. */
  accessory?: React.ReactNode;
}) {
  const { spacing, dark } = useTheme();
  // White on the solid card in both schemes: in dark mode onPrimary turns dark.
  const solid = tone === 'solid';
  const ink: ColorName = !solid || dark ? 'text' : 'onPrimary';
  // A bit less bright than pure white on the dark card.
  const dim = solid && dark ? 0.9 : 1;

  return (
    <TintedCard
      color="primary"
      hexagon={false}
      soft={tone === 'soft'}
      tint={tone === 'light' ? LIGHT_TINT : undefined}
      wash={tone === 'light'}
      style={{ gap: spacing.sm }}>
      {accessory}
      <Text variant="subtitle" color={ink} style={{ opacity: dim }}>
        {title}
      </Text>
      {caption ? (
        <Text variant="caption" color={solid ? ink : 'textMuted'} style={{ opacity: 0.85 * dim }}>
          {caption}
        </Text>
      ) : null}
      <View style={{ opacity: dim }}>
        {facts.map((fact) => (
          <RiskRow key={fact.label} ink={ink} {...fact} />
        ))}
      </View>
    </TintedCard>
  );
}
