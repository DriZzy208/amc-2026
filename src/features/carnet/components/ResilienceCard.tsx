import { useActionPlan } from '@/features/batiment';
import type { AddressKey } from '@/shared/domain';
import { Card, Text } from '@/shared/ui';

import { useDoneActions } from '../hooks';

/** Simple resilience score: proposed actions of the plan that the owner marked as done. */
export function ResilienceCard({ addressKey }: { addressKey: AddressKey }) {
  const plan = useActionPlan(addressKey);
  const done = useDoneActions(addressKey);

  if (plan.isPending || done.isPending) {
    return (
      <Card>
        <Text color="textMuted">Calcul du score…</Text>
      </Card>
    );
  }
  const error = plan.error ?? done.error;
  if (error || !plan.data || !done.data) {
    return (
      <Card>
        <Text color="danger">{error?.message ?? 'Score indisponible.'}</Text>
      </Card>
    );
  }

  const doneIds = done.data;
  const total = plan.data.length;
  const doneCount = plan.data.filter((action) => doneIds.includes(action.id)).length;
  const percent = total === 0 ? 100 : Math.round((doneCount / total) * 100);

  return (
    <Card>
      <Text variant="caption" color="textMuted" bold>
        Score de résilience
      </Text>
      <Text variant="display" color="primary">
        {percent} %
      </Text>
      <Text color="textMuted">
        {total === 0 ? 'Aucun geste proposé' : `${doneCount} / ${total} gestes faits`}
      </Text>
    </Card>
  );
}
