import { Alert, Pressable, View } from 'react-native';

import { riskLabel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { scoreLevel, type BuildingScore } from '../buildingScore';
import { lessExposedShare } from '../scoreRank';
import { ScoreArc } from './ScoreArc';

function levelText(score: BuildingScore) {
  const low = riskLabel(scoreLevel(score.low));
  const high = riskLabel(scoreLevel(score.high));
  return low === high
    ? low
    : t(`${low} à ${high.toLowerCase()}`, `${low} to ${high.toLowerCase()}`);
}

function explanation(score: BuildingScore | null) {
  const base = t(
    'Inondation, chaleur, tempêtes, sécheresse et plomb réunis. Plus le score est haut, plus l’adresse est exposée.',
    'Flooding, heat, storms, drought and lead combined. The higher the score, the more exposed the address.',
  );
  if (!score) return base;
  const share = lessExposedShare(score);
  const rank =
    share === null
      ? ''
      : t(
          `\n\nPlus exposée que ${share} % des adresses couvertes par l’app.`,
          `\n\nMore exposed than ${share}% of the addresses the app covers.`,
        );
  return (
    base +
    rank +
    t(`\n\nDonnées disponibles : ${score.coverage} %`, `\n\nData available: ${score.coverage}%`)
  );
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
        <Text variant="subtitle">{t('Risque global', 'Overall risk')}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Comment le score est calculé', 'How the score is computed')}
          hitSlop={spacing.md}
          onPress={() => Alert.alert(t('Risque global', 'Overall risk'), explanation(score))}>
          <Icon name="help" size={18} color="textMuted" />
        </Pressable>
      </View>
      {score ? (
        <ScoreArc
          low={Math.round(score.low)}
          high={Math.round(score.high)}
          label={levelText(score)}
          ink="text"
          ready={ready}
        />
      ) : (
        <>
          <Text variant="display" center>
            {t('Non évalué', 'Not assessed')}
          </Text>
          <Text color="textMuted" center>
            {t(
              'Le score d’inondation manque pour cette adresse.',
              'The flood score is missing for this address.',
            )}
          </Text>
        </>
      )}
    </View>
  );
}
