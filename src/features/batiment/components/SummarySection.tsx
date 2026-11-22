import { ScrollView, View } from 'react-native';

import { riskLabel, type AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, LoadingState, Text } from '@/shared/ui';

import { useBuilding, useBuildingScore } from '../hooks';
import { TABULAR } from '../tabular';
import { explainRisk, overallRisk } from '../riskSummary';
import { BuildingScoreCard } from './BuildingScoreCard';
import { HOME_BUTTON_CLEARANCE } from './HomeButton';
import { NotFoundNotice } from './NotFoundNotice';
import { RiskRow } from './RiskRow';
import { RiskScale } from './RiskScale';
import { ScoreCriteriaCard } from './ScoreCriteriaCard';
import { StatTile } from './StatTile';
import { TintedCard } from './TintedCard';
import { WaterLevel } from './WaterLevel';

const UNKNOWN = '—';
const NOT_FOUND_TITLE = 'Aucune donnée trouvée';

export function SummarySection({ address }: { address: AddressRecord }) {
  const { spacing, dark } = useTheme();
  const { data: building, isPending, error, refetch } = useBuilding(address.key);
  const { score, levels, lead, leadPending, surfaces, sites, context } = useBuildingScore(address);
  const floodCriterion = score?.criteria.find((criterion) => criterion.id === 'flood');
  const { risk } = address;
  const overall = overallRisk(risk);
  // White on the card in both schemes: in dark mode onPrimary turns dark.
  const ink = dark ? 'text' : 'onPrimary';
  // A bit less bright than pure white on the dark card.
  const dim = dark ? 0.9 : 1;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.lg, paddingBottom: HOME_BUTTON_CLEARANCE }}>
      {/* Reading order: overall score, other criteria, then the flood score in detail. */}
      <BuildingScoreCard score={score} />
      <ScoreCriteriaCard
        score={score}
        levels={levels}
        lead={lead}
        leadPending={leadPending}
        surfaces={surfaces}
        sites={sites}
        context={context}
      />
      <TintedCard color="primary" hexagon={false} style={{ gap: spacing.md }}>
        <WaterLevel level={overall} color="surface" />
        <Text color={ink} style={{ opacity: 0.85 * dim }}>
          Risque d’inondation
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
          <Text variant="display" color={ink} style={{ flexShrink: 1, opacity: dim }}>
            {riskLabel(overall)}
          </Text>
          <Text variant="subtitle" color={ink} style={[TABULAR, { opacity: 0.85 * dim }]}>
            {overall}/5
          </Text>
        </View>
        <RiskScale level={overall} />
        {explainRisk(risk).map((sentence) => (
          <Text key={sentence} color={ink} style={{ opacity: dim }}>
            {sentence}
          </Text>
        ))}
        <View style={{ opacity: dim }}>
          <RiskRow icon="rain" label="Pluies abondantes" ink={ink} level={risk.rain} />
          <RiskRow icon="flood" label="Crue de rivière" ink={ink} level={risk.flood} />
          <RiskRow
            icon="basin"
            label="Dans une cuvette"
            value={risk.basin ? 'Oui' : 'Non'}
            ink={ink}
          />
        </View>
        {floodCriterion?.points != null ? (
          <Text variant="caption" color={ink} style={[TABULAR, { opacity: 0.85 * dim }]}>
            Contribution au score global : {floodCriterion.points} points sur{' '}
            {floodCriterion.weight}
          </Text>
        ) : null}
      </TintedCard>

      {/* Building figures from the assessment roll: a failed request only affects this block. */}
      {isPending ? (
        <LoadingState />
      ) : error ? (
        <NotFoundNotice title={NOT_FOUND_TITLE} cause={error.message} onRetry={refetch} />
      ) : building && (building.matricule !== null || building.yearBuilt !== null) ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          <StatTile
            label="Construit en"
            value={building.yearBuilt?.toString() ?? UNKNOWN}
            illustration="crane"
            tint="primary"
          />
          <StatTile
            label="Étages"
            value={building.floors?.toString() ?? UNKNOWN}
            illustration="building"
            tint="primary"
          />
          <StatTile
            label="Logements"
            value={building.units?.toString() ?? UNKNOWN}
            illustration="house"
            tint="primary"
          />
          <StatTile
            label="Usage"
            value={building.usage ?? UNKNOWN}
            illustration="paper"
            tint="primary"
          />
        </View>
      ) : (
        <NotFoundNotice
          title={NOT_FOUND_TITLE}
          cause="Le rôle foncier de la Ville n’a aucune unité d’évaluation à cette adresse."
        />
      )}

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Icon name="info" size={16} color="textMuted" />
        <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
          Estimation basée sur la grille de vulnérabilité 2025 de la Ville. Ce n’est pas une
          inspection.
        </Text>
      </View>
    </ScrollView>
  );
}
