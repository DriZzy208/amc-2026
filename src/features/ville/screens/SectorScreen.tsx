import { Stack } from 'expo-router';

import { riskLabel } from '@/shared/domain';
import { Card, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { useSector } from '../hooks';
import { BOROUGH_NAMES, formatCount, protectedShare, unprotectedCount } from '../sector';

// Below this share of protected buildings, a sector is worth a targeted subsidy campaign.
const PRIORITY_THRESHOLD = 0.25;

export function SectorScreen({ id }: { id: string }) {
  const { data, isPending, error, refetch } = useSector(id);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const share = protectedShare(data);

  return (
    <Screen scroll edges={[]}>
      <Stack.Screen options={{ title: data.name }} />
      <Text color="textMuted">{BOROUGH_NAMES[data.borough]}</Text>
      {share < PRIORITY_THRESHOLD ? (
        <Text bold color="danger">
          Secteur prioritaire pour une campagne de subventions
        </Text>
      ) : null}
      <Card>
        <Text variant="caption" color="textMuted">
          Risque pluie
        </Text>
        <Text variant="subtitle">
          {data.rainRisk}/5 · {riskLabel(data.rainRisk)}
        </Text>
      </Card>
      <Card>
        <Text variant="caption" color="textMuted">
          Bâtiments à risque
        </Text>
        <Text variant="subtitle">{formatCount(data.buildingsAtRisk)}</Text>
      </Card>
      <Card>
        <Text variant="caption" color="textMuted">
          Bâtiments protégés
        </Text>
        <Text variant="subtitle">
          {formatCount(data.buildingsProtected)} ({Math.round(share * 100)} %)
        </Text>
      </Card>
      <Card>
        <Text variant="caption" color="textMuted">
          Sans protection connue
        </Text>
        <Text variant="subtitle">{formatCount(unprotectedCount(data))}</Text>
      </Card>
      <Card>
        <Text variant="caption" color="textMuted">
          Interventions des pompiers pour inondation
        </Text>
        <Text variant="subtitle">{formatCount(data.pastFloodCalls)}</Text>
      </Card>
    </Screen>
  );
}
