import { FlatList } from 'react-native';

import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, LoadingState } from '@/shared/ui';

import { useHistory } from '../hooks';
import { HistoryRow } from './HistoryRow';
import { HOME_BUTTON_CLEARANCE } from './HomeButton';
import { NotFoundNotice } from './NotFoundNotice';

export function HistorySection({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const { data, isPending, error, refetch } = useHistory(addressKey);

  if (isPending) return <LoadingState />;
  if (error) {
    return <NotFoundNotice title="Aucun permis trouvé" cause={error.message} onRetry={refetch} />;
  }

  return (
    <FlatList
      showsVerticalScrollIndicator={false}
      data={data}
      keyExtractor={(entry) => entry.id}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: spacing.sm,
        paddingBottom: HOME_BUTTON_CLEARANCE,
      }}
      ListEmptyComponent={
        <EmptyState
          title="Aucun permis ni travaux"
          message="La Ville n’a aucun permis de construction à cette adresse depuis 1990. Les travaux que vous ajoutez dans votre carnet apparaîtront ici."
          icon="history"
        />
      }
      renderItem={({ item, index }) => (
        <HistoryRow entry={item} last={index === (data?.length ?? 0) - 1} />
      )}
    />
  );
}
