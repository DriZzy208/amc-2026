import { ScrollView, View } from 'react-native';

import { riskColor, riskLabel, riskOnColor, type AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Icon, LoadingState, Text } from '@/shared/ui';

import { useBuilding } from '../hooks';
import { TABULAR } from '../tabular';
import { explainRisk, overallRisk } from '../riskSummary';
import { NotFoundNotice } from './NotFoundNotice';
import { RiskRow } from './RiskRow';
import { RiskScale } from './RiskScale';
import { StatTile } from './StatTile';
import { TintedCard } from './TintedCard';

const UNKNOWN = '—';
const NOT_FOUND_TITLE = 'Aucune donnée trouvée';

export function SummarySection({ address }: { address: AddressRecord }) {
  const { spacing } = useTheme();
  const { data: building, isPending, error, refetch } = useBuilding(address.key);
  const { risk } = address;
  const overall = overallRisk(risk);

  return (
    <ScrollView contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
      {/* The risk comes first: it is what the owner opens the sheet for. */}
      <TintedCard
        color={riskColor(overall)}
        icon="flood"
        iconColor={riskOnColor(overall)}
        style={{ gap: spacing.md }}>
        <Text color={riskOnColor(overall)} style={{ opacity: 0.85 }}>
          Risque d’inondation
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm }}>
          <Text variant="display" color={riskOnColor(overall)} style={{ flexShrink: 1 }}>
            {riskLabel(overall)}
          </Text>
          <Text
            variant="subtitle"
            color={riskOnColor(overall)}
            style={[TABULAR, { opacity: 0.85 }]}>
            {overall}/5
          </Text>
        </View>
        <RiskScale level={overall} />
        {explainRisk(risk).map((sentence) => (
          <Text key={sentence} color={riskOnColor(overall)}>
            {sentence}
          </Text>
        ))}
      </TintedCard>

      <View>
        <RiskRow
          icon="rain"
          label="Pluies abondantes"
          value={`${risk.rain}/5 · ${riskLabel(risk.rain)}`}
          color={riskColor(risk.rain)}
        />
        <RiskRow
          icon="flood"
          label="Crue de rivière"
          value={`${risk.flood}/5 · ${riskLabel(risk.flood)}`}
          color={riskColor(risk.flood)}
        />
        <RiskRow
          icon="basin"
          label="Dans une cuvette"
          value={risk.basin ? 'Oui' : 'Non'}
          color={risk.basin ? 'warning' : undefined}
          last
        />
      </View>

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
            icon="calendar"
            tint="primary"
          />
          <StatTile
            label="Étages"
            value={building.floors?.toString() ?? UNKNOWN}
            icon="house"
            tint="verified"
          />
          <StatTile
            label="Logements"
            value={building.units?.toString() ?? UNKNOWN}
            icon="home"
            tint="primaryDark"
          />
          <StatTile label="Usage" value={building.usage ?? UNKNOWN} icon="document" tint="accent" />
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
          Ce score est une estimation pour le secteur (grille de vulnérabilité 2025 de la Ville).
        </Text>
      </View>
    </ScrollView>
  );
}
