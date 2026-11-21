import { FlatList } from 'react-native';

import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState } from '@/shared/ui';

import { useHistory } from '../hooks';
import { HistoryRow } from './HistoryRow';

export function HistorySection({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const { data, isPending, error, refetch } = useHistory(addressKey);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <FlatList
      data={data}
      keyExtractor={(entry) => entry.id}
      contentContainerStyle={{ gap: spacing.md, flexGrow: 1 }}
      ListEmptyComponent={
        <EmptyState
          title="Aucun permis ni travaux"
          message="Les travaux que vous ajoutez dans votre carnet apparaîtront ici."
          icon="time-outline"
        />
      }
      renderItem={({ item }) => <HistoryRow entry={item} />}
    />
  );
}
