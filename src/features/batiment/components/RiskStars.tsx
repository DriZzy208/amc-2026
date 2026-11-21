import type { RiskLevel } from '@/shared/domain';
import { Text } from '@/shared/ui';

const STEPS = [1, 2, 3, 4, 5];

/** Safety out of 5 as stars, the inverse of the risk: no risk is 5 stars, a very high risk is none. */
export function RiskStars({ level }: { level: RiskLevel }) {
  const stars = 5 - level;

  return (
    <Text accessibilityLabel={`${stars} étoile${stars > 1 ? 's' : ''} sur 5`}>
      {STEPS.map((step) => (
        <Text key={step} color={step <= stars ? 'warning' : 'border'}>
          ★
        </Text>
      ))}
    </Text>
  );
}
