import { Alert, Pressable, View } from 'react-native';

import { riskLabel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';

import { scoreLevel, type BuildingScore } from '../buildingScore';
import { lessExposedShare } from '../scoreRank';
import { ScoreArc } from './ScoreArc';

function levelText(score: BuildingScore) {
  const low = riskLabel(scoreLevel(score.low));
  const high = riskLabel(scoreLevel(score.high));
  return low === high ? low : `${low} à ${high.toLowerCase()}`;
}

const EXPLANATION =
  'Inondation, chaleur, tempêtes, sécheresse et plomb réunis. Plus le score est haut, plus l’adresse est exposée.';

function explanation(score: BuildingScore | null) {
  if (!score) return EXPLANATION;
  const share = lessExposedShare(score);
  const rank =
    share === null ? '' : `\n\nPlus exposée que ${share} % des adresses couvertes par l’app.`;
  return `${EXPLANATION}${rank}\n\nDonnées disponibles : ${score.coverage} %`;
}

/** The headline of the sheet, straight on the page: overall score on a gauge, the explanation behind a help button. */
export function BuildingScoreCard({
  score,
  ready = true,
}: {
  score: BuildingScore | null;
  /** False while the sheet's data is still loading: the gauge waits to fill once. */
  ready?: boolean;
}) {
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.lg }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.sm,
        }}>
        <Text variant="subtitle">Risque global</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Comment le score est calculé"
          hitSlop={spacing.md}
          onPress={() => Alert.alert('Risque global', explanation(score))}>
          <Icon name="help" size={18} color="textMuted" />
        </Pressable>
      </View>
      {score ? (
        <>
          <ScoreArc
            low={Math.round(score.low)}
            high={Math.round(score.high)}
            label={levelText(score)}
            ink="text"
            ready={ready}
          />
        </>
      ) : (
        <>
          <Text variant="display" center>
            Non évalué
          </Text>
          <Text color="textMuted" center>
            Le score d’inondation manque pour cette adresse.
          </Text>
        </>
      )}
    </View>
  );
}
