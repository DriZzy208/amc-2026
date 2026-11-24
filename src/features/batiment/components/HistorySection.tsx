import { FlatList } from 'react-native';

import { isLinkedCity, type AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, LoadingState, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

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
    return (
      <NotFoundNotice
        title={t('Aucun permis trouvé', 'No permits found')}
        cause={error.message}
        onRetry={refetch}
      />
    );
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
            {t('Permis non disponibles pour cette ville.', 'Permits not available for this city.')}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={
        <EmptyState
          title={
            noPermitData
              ? t('Permis non disponibles', 'Permits not available')
              : t('Aucun permis ni travaux', 'No permits or work')
          }
          message={
            noPermitData
              ? t(
                  'Les données de la Ville de Montréal ne couvrent pas les permis de cette ville. Les travaux que vous ajoutez dans votre carnet apparaîtront ici.',
                  'The City of Montréal’s data does not cover this city’s permits. Work you add to your home log will show up here.',
                )
              : t(
                  'La Ville n’a aucun permis de construction à cette adresse depuis 1990. Les travaux que vous ajoutez dans votre carnet apparaîtront ici.',
                  'The City has no building permit at this address since 1990. Work you add to your home log will show up here.',
                )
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
