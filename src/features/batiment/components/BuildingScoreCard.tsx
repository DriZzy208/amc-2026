import { View } from 'react-native';

import { riskLabel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { scoreLevel, type BuildingScore } from '../buildingScore';
import { TABULAR } from '../tabular';
import { RiskScale } from './RiskScale';
import { TintedCard } from './TintedCard';

function levelText(score: BuildingScore) {
  const low = riskLabel(scoreLevel(score.low));
  const high = riskLabel(scoreLevel(score.high));
  return low === high ? low : `${low} à ${high.toLowerCase()}`;
}

/** The headline of the sheet: overall exposure, with how much of it is backed by data. */
export function BuildingScoreCard({ score }: { score: BuildingScore | null }) {
  const { spacing, dark } = useTheme();
  // White on the card in both schemes, like the flood card.
  const ink = dark ? 'text' : 'onPrimary';

  return (
    <TintedCard color="primary" hexagon={false} style={{ gap: spacing.md }}>
      <Text color={ink} style={{ opacity: 0.85 }}>
        Exposition du bâtiment
      </Text>
      {score ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
            <Text variant="display" color={ink} style={TABULAR}>
              {score.low === score.high ? score.low : `${score.low} à ${score.high}`}
            </Text>
            <Text variant="subtitle" color={ink} style={[TABULAR, { opacity: 0.85 }]}>
              /100
            </Text>
          </View>
          <Text variant="subtitle" color={ink}>
            {levelText(score)}
          </Text>
          <RiskScale level={scoreLevel(score.low)} />
          <Text color={ink}>
            Mesure les risques physiques de l’emplacement, pas l’état du bâtiment.
          </Text>
          <Text variant="caption" color={ink} style={[TABULAR, { opacity: 0.85 }]}>
            Couverture des données : {score.coverage} %
          </Text>
        </>
      ) : (
        <>
          <Text variant="display" color={ink}>
            Non évalué
          </Text>
          <Text color={ink}>Le score d’inondation manque pour cette adresse.</Text>
        </>
      )}
    </TintedCard>
  );
}
