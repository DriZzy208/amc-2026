import { FlatList } from 'react-native';

import { isLinkedCity, type AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, LoadingState, Text } from '@/shared/ui';

import { useAddress, useHistory } from '../hooks';
import { HistoryRow } from './HistoryRow';
import { HOME_BUTTON_CLEARANCE } from './HomeButton';
import { NotFoundNotice } from './NotFoundNotice';

export function HistorySection({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const { data, isPending, error, refetch } = useHistory(addressKey);
  const address = useAddress(addressKey);
  // The City's permits stop at its limits: an empty list there says nothing about the building.
  const noPermitData = address.data ? isLinkedCity(address.data.borough) : false;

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
      ListHeaderComponent={
        noPermitData && data && data.length > 0 ? (
          <Text variant="caption" color="textMuted">
            Permis non disponibles pour cette ville.
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <EmptyState
          title={noPermitData ? 'Permis non disponibles' : 'Aucun permis ni travaux'}
          message={
            noPermitData
              ? 'Les données de la Ville de Montréal ne couvrent pas les permis de cette ville. Les travaux que vous ajoutez dans votre carnet apparaîtront ici.'
              : 'La Ville n’a aucun permis de construction à cette adresse depuis 1990. Les travaux que vous ajoutez dans votre carnet apparaîtront ici.'
          }
          icon="history"
        />
      }
      renderItem={({ item, index }) => (
        <HistoryRow entry={item} last={index === (data?.length ?? 0) - 1} />
      )}
    />
  );
}
