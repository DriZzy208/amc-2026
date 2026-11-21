import { getSubsidy } from '@/shared/data';
import type { Action } from '@/shared/domain';
import { Card, Text } from '@/shared/ui';

import { InfoRow } from './InfoRow';
import { SubsidySheet } from './SubsidySheet';

export function ActionCard({ action }: { action: Action }) {
  return (
    <Card>
      <Text variant="subtitle">{action.title}</Text>
      <Text>{action.why}</Text>
      <InfoRow label="Coût estimé" value={action.estimatedCost} />
      <Text variant="subtitle">Aide financière</Text>
      {action.subsidies.map(getSubsidy).map((subsidy) => (
        <SubsidySheet key={subsidy.id} subsidy={subsidy} />
      ))}
    </Card>
  );
}
