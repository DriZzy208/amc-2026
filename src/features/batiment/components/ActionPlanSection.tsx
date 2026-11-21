import { FlatList } from 'react-native';

import { useDoneActions, useToggleActionDone } from '@/features/carnet';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState } from '@/shared/ui';

import { useActionPlan } from '../hooks';
import { ActionCard } from './ActionCard';
import { NotFoundNotice } from './NotFoundNotice';
import { PlanProgress } from './PlanProgress';

export function ActionPlanSection({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const plan = useActionPlan(addressKey);
  const done = useDoneActions(addressKey);
  const toggleDone = useToggleActionDone();

  if (plan.isPending || done.isPending) return <LoadingState />;
  if (plan.error) {
    return (
      <NotFoundNotice
        title="Plan d’action indisponible"
        cause={`Le plan dépend de l’année et des permis du bâtiment. ${plan.error.message}`}
        onRetry={plan.refetch}
      />
    );
  }
  if (done.error) return <ErrorState error={done.error} onRetry={done.refetch} />;
  const actions = plan.data ?? [];
  const doneCount = actions.filter((action) => done.data.includes(action.id)).length;

  return (
    <FlatList
      data={actions}
      keyExtractor={(action) => action.id}
      contentContainerStyle={{ gap: spacing.md, flexGrow: 1, paddingBottom: spacing.lg }}
      ListHeaderComponent={
        actions.length > 0 ? <PlanProgress done={doneCount} total={actions.length} /> : undefined
      }
      ListEmptyComponent={
        <EmptyState
          title="Aucun geste urgent"
          message="Le risque connu pour cette adresse ne demande pas de travaux prioritaires."
          icon="shield"
        />
      }
      renderItem={({ item, index }) => (
        <ActionCard
          action={item}
          position={index + 1}
          done={done.data.includes(item.id)}
          onToggleDone={() => toggleDone.mutate({ key: addressKey, actionId: item.id })}
        />
      )}
    />
  );
}
