import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { CityHeadline } from '../components/CityHeadline';
import { SectorMap } from '../components/SectorMap';
import { SectorRow } from '../components/SectorRow';
import { SelectedSectorBar } from '../components/SelectedSectorBar';
import { usePrioritySectors, useSectorShapes } from '../hooks';

function openSector(id: string) {
  router.push({ pathname: '/ville/secteur/[id]', params: { id } });
}

export function CityMapScreen() {
  const { spacing } = useTheme();
  const sectors = usePrioritySectors();
  const shapes = useSectorShapes();
  const [selection, setSelection] = useState<{ id: string } | null>(null);

  if (sectors.isPending || shapes.isPending) return <LoadingState />;
  if (sectors.error) return <ErrorState error={sectors.error} onRetry={sectors.refetch} />;
  if (shapes.error) return <ErrorState error={shapes.error} onRetry={shapes.refetch} />;

  const selectSector = (id: string) => setSelection({ id });
  const selectedSector = sectors.data.find((sector) => sector.id === selection?.id);

  return (
    <Screen padded={false} style={{ gap: 0 }}>
      {sectors.data.length > 0 ? <CityHeadline sectors={sectors.data} /> : null}
      <SectorMap
        shapes={shapes.data}
        sectors={sectors.data}
        selection={selection}
        onSelect={selectSector}
      />
      {selectedSector ? (
        <SelectedSectorBar
          sector={selectedSector}
          onOpen={() => openSector(selectedSector.id)}
          onClose={() => setSelection(null)}
        />
      ) : null}
      <FlatList
        data={sectors.data}
        extraData={selection}
        keyExtractor={(sector) => sector.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListHeaderComponent={
          <View>
            <Text variant="subtitle">Secteurs prioritaires</Text>
            <Text variant="caption" color="textMuted">
              Où lancer d’abord une campagne de subventions
            </Text>
          </View>
        }
        ListEmptyComponent={<EmptyState title="Aucun secteur" icon="map-outline" />}
        renderItem={({ item, index }) => (
          <SectorRow
            sector={item}
            rank={index + 1}
            selected={item.id === selection?.id}
            onPress={() => selectSector(item.id)}
          />
        )}
      />
    </Screen>
  );
}
