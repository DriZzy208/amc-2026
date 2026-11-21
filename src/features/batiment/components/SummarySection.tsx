import { ScrollView, View } from 'react-native';

import { riskColor, riskLabel, riskOnColor, type AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Icon, LoadingState, Text } from '@/shared/ui';

import { useBuilding } from '../hooks';
import { explainRisk, overallRisk } from '../riskSummary';
import { NotFoundNotice } from './NotFoundNotice';
import { RiskFactor } from './RiskFactor';
import { RiskScale } from './RiskScale';
import { StatTile } from './StatTile';

const UNKNOWN = '—';
const NOT_FOUND_TITLE = 'Aucune donnée trouvée';

export function SummarySection({ address }: { address: AddressRecord }) {
  const { colors, spacing, radius } = useTheme();
  const { data: building, isPending, error, refetch } = useBuilding(address.key);
  const { risk } = address;
  const overall = overallRisk(risk);

  return (
    <ScrollView contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.lg }}>
      {/* The risk comes first: it is what the owner opens the sheet for. */}
      <Card style={{ gap: spacing.md }}>
        <Text variant="caption" color="textMuted" bold>
          Risque d’inondation
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <Text variant="title" color={riskColor(overall)} style={{ flexShrink: 1 }}>
            {riskLabel(overall)}
          </Text>
          <View
            style={{
              backgroundColor: colors[riskColor(overall)],
              borderRadius: radius.pill,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xs,
            }}>
            <Text bold color={riskOnColor(overall)}>
              {overall}/5
            </Text>
          </View>
        </View>
        <RiskScale level={overall} />
        {explainRisk(risk).map((sentence) => (
          <Text key={sentence}>{sentence}</Text>
        ))}
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <RiskFactor
            icon="rain"
            label="Pluies abondantes"
            value={`${risk.rain}/5`}
            color={riskColor(risk.rain)}
          />
          <RiskFactor
            icon="flood"
            label="Crue de rivière"
            value={`${risk.flood}/5`}
            color={riskColor(risk.flood)}
          />
          <RiskFactor
            icon="basin"
            label="Dans une cuvette"
            value={risk.basin ? 'Oui' : 'Non'}
            color={risk.basin ? 'warning' : 'textMuted'}
          />
        </View>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <Text variant="caption" color="textMuted" bold>
          Bâtiment
        </Text>
        {/* The risk above is local, so a failed request only affects this card. */}
        {isPending ? (
          <LoadingState />
        ) : error ? (
          <NotFoundNotice title={NOT_FOUND_TITLE} cause={error.message} onRetry={refetch} />
        ) : building && (building.matricule !== null || building.yearBuilt !== null) ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            <StatTile value={building.yearBuilt?.toString() ?? UNKNOWN} label="Construit en" />
            <StatTile value={building.floors?.toString() ?? UNKNOWN} label="Étages" />
            <StatTile value={building.units?.toString() ?? UNKNOWN} label="Logements" />
            <StatTile value={building.usage ?? UNKNOWN} label="Usage" />
          </View>
        ) : (
          <NotFoundNotice
            title={NOT_FOUND_TITLE}
            cause="Le rôle foncier de la Ville n’a aucune unité d’évaluation à cette adresse."
          />
        )}
      </Card>

      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Icon name="info" size={16} color="textMuted" />
        <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
          Ce score est une estimation pour le secteur (grille de vulnérabilité 2025 de la Ville),
          pas une inspection de votre bâtiment.
        </Text>
      </View>
    </ScrollView>
  );
}
