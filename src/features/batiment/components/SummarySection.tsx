import { ScrollView } from 'react-native';

import { riskColor, riskLabel, type AddressRecord, type RiskLevel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, ErrorState, LoadingState, Text } from '@/shared/ui';

import { useBuilding } from '../hooks';
import { explainRisk, overallRisk } from '../riskSummary';
import { InfoRow } from './InfoRow';

const UNKNOWN = 'Inconnu';

function formatRisk(level: RiskLevel): string {
  return `${level}/5 · ${riskLabel(level)}`;
}

export function SummarySection({ address }: { address: AddressRecord }) {
  const { spacing } = useTheme();
  const { data: building, isPending, error, refetch } = useBuilding(address.key);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const { risk } = address;
  const overall = overallRisk(risk);
  const hasRollData = building.matricule !== null || building.yearBuilt !== null;

  return (
    <ScrollView contentContainerStyle={{ gap: spacing.md }}>
      <Card>
        <Text variant="subtitle">Bâtiment</Text>
        {hasRollData ? (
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
          <Text color="textMuted">Aucune donnée du rôle foncier pour cette adresse.</Text>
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
