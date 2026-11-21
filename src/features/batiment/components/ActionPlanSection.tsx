import { FlatList } from 'react-native';

import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, LoadingState } from '@/shared/ui';

import { useActionPlan } from '../hooks';
import { ActionCard } from './ActionCard';
import { NotFoundNotice } from './NotFoundNotice';

export function ActionPlanSection({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const plan = useActionPlan(addressKey);

  if (plan.isPending) return <LoadingState />;
  if (plan.error) {
    return (
      <NotFoundNotice
        title="Plan d’action indisponible"
        cause={`Le plan dépend de l’année et des permis du bâtiment. ${plan.error.message}`}
        onRetry={plan.refetch}
      />
    );
  }

  return (
    <FlatList
      data={plan.data}
      keyExtractor={(action) => action.id}
      contentContainerStyle={{ gap: spacing.md, flexGrow: 1, paddingBottom: spacing.lg }}
      ListEmptyComponent={
        <EmptyState
          title="Aucun geste urgent"
          message="Le risque connu pour cette adresse ne demande pas de travaux prioritaires."
          icon="shield"
        />
      }
      renderItem={({ item, index }) => <ActionCard action={item} position={index + 1} />}
    />
  );
}
