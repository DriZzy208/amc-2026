import { ScrollView } from 'react-native';

import { riskColor, riskLabel, type AddressRecord, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, LoadingState, Text } from '@/shared/ui';

import { useBuilding } from '../hooks';
import { explainRisk, overallRisk } from '../riskSummary';
import { InfoRow } from './InfoRow';
import { NotFoundNotice } from './NotFoundNotice';

const UNKNOWN = 'Inconnu';
const NOT_FOUND_TITLE = 'Aucune donnée trouvée';

function formatRisk(level: RiskLevel): string {
  return `${level}/5 · ${riskLabel(level)}`;
}

export function SummarySection({ address }: { address: AddressRecord }) {
  const { spacing } = useTheme();
  const { data: building, isPending, error, refetch } = useBuilding(address.key);
  const { risk } = address;
  const overall = overallRisk(risk);

  return (
    <ScrollView contentContainerStyle={{ gap: spacing.md }}>
      <Card>
        <Text variant="subtitle">Bâtiment</Text>
        {/* The risk below is local, so a failed request only affects this card. */}
        {isPending ? (
          <LoadingState />
        ) : error ? (
          <NotFoundNotice title={NOT_FOUND_TITLE} cause={error.message} onRetry={refetch} />
        ) : building && (building.matricule !== null || building.yearBuilt !== null) ? (
          <>
            <InfoRow
              label="Année de construction"
              value={building.yearBuilt?.toString() ?? UNKNOWN}
            />
            <InfoRow label="Étages" value={building.floors?.toString() ?? UNKNOWN} />
            <InfoRow label="Logements" value={building.units?.toString() ?? UNKNOWN} />
            <InfoRow label="Usage" value={building.usage ?? UNKNOWN} />
          </>
        ) : (
          <NotFoundNotice
            title={NOT_FOUND_TITLE}
            cause="Le rôle foncier de la Ville n’a aucune unité d’évaluation à cette adresse."
          />
        )}
      </Card>
      <Card>
        <Text variant="subtitle">Risque d’inondation</Text>
        <Text variant="title" color={riskColor(overall)}>
          {riskLabel(overall)}
        </Text>
        {explainRisk(risk).map((sentence) => (
          <Text key={sentence}>{sentence}</Text>
        ))}
        <InfoRow
          label="Pluies abondantes"
          value={formatRisk(risk.rain)}
          color={riskColor(risk.rain)}
        />
        <InfoRow
          label="Crue de rivière"
          value={formatRisk(risk.flood)}
          color={riskColor(risk.flood)}
        />
        <InfoRow
          label="Dans une cuvette"
          value={risk.basin ? 'Oui' : 'Non'}
          color={risk.basin ? 'warning' : undefined}
        />
        <Text variant="caption" color="textMuted">
          Ce score est une estimation pour le secteur (grille de vulnérabilité 2025 de la Ville),
          pas une inspection de votre bâtiment.
        </Text>
      </Card>
    </ScrollView>
  );
}
