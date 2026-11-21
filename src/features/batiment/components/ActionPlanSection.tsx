import { FlatList } from 'react-native';

import { useDoneActions, useToggleActionDone } from '@/features/carnet';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState } from '@/shared/ui';

import { useActionPlan } from '../hooks';
import { ActionCard } from './ActionCard';

export function ActionPlanSection({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const plan = useActionPlan(addressKey);
  const done = useDoneActions(addressKey);
  const toggleDone = useToggleActionDone();

  if (plan.isPending || done.isPending) return <LoadingState />;
  if (plan.error) return <ErrorState error={plan.error} onRetry={plan.refetch} />;
  if (done.error) return <ErrorState error={done.error} onRetry={done.refetch} />;

  return (
    <FlatList
      data={plan.data}
      keyExtractor={(action) => action.id}
      contentContainerStyle={{ gap: spacing.md, flexGrow: 1 }}
      ListEmptyComponent={
        <EmptyState
          title="Aucun geste urgent"
          message="Le risque connu pour cette adresse ne demande pas de travaux prioritaires."
          icon="shield-checkmark-outline"
        />
      }
      renderItem={({ item }) => (
        <ActionCard
          action={item}
          done={done.data.includes(item.id)}
          onToggleDone={() => toggleDone.mutate({ key: addressKey, actionId: item.id })}
        />
      )}
    />
  );
}
