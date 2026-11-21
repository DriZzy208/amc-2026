import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, View } from 'react-native';

import type { Sector } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { CityHeadline } from '../components/CityHeadline';
import { SectorMap } from '../components/SectorMap';
import { SECTOR_ROW_HEIGHT, SectorRow } from '../components/SectorRow';
import { usePrioritySectors, useSectorShapes } from '../hooks';
import { MEDIUM } from '../textStyles';

const LIST_HEADER_HEIGHT = 32;

function openSector(id: string) {
  router.push({ pathname: '/ville/secteur/[id]', params: { id } });
}

export function CityMapScreen() {
  const { spacing } = useTheme();
  const sectors = usePrioritySectors();
  const shapes = useSectorShapes();
  const listRef = useRef<FlatList<Sector>>(null);
  const [selection, setSelection] = useState<{ id: string } | null>(null);

  if (sectors.isPending || shapes.isPending) return <LoadingState />;
  if (sectors.error) return <ErrorState error={sectors.error} onRetry={sectors.refetch} />;
  if (shapes.error) return <ErrorState error={shapes.error} onRetry={shapes.refetch} />;

  const sectorList = sectors.data;
  const rowStep = SECTOR_ROW_HEIGHT + spacing.xs;

  function selectOnMap(id: string) {
    setSelection({ id });
    const index = sectorList.findIndex((sector) => sector.id === id);
    if (index >= 0) listRef.current?.scrollToIndex({ index, viewPosition: 0.5 });
  }

  // Tapping the selected row again clears the selection.
  function toggleRow(id: string) {
    setSelection((current) => (current?.id === id ? null : { id }));
  }

  return (
    <Screen padded={false} style={{ gap: 0 }}>
      {sectorList.length > 0 ? <CityHeadline sectors={sectorList} /> : null}
      <SectorMap
        shapes={shapes.data}
        sectors={sectorList}
        selection={selection}
        onSelect={selectOnMap}
      />
      <FlatList
        ref={listRef}
        data={sectorList}
        extraData={selection}
        keyExtractor={(sector) => sector.id}
        getItemLayout={(_, index) => ({
          length: SECTOR_ROW_HEIGHT,
          offset: spacing.md + LIST_HEADER_HEIGHT + rowStep * index,
          index,
        })}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: spacing.sm,
          paddingVertical: spacing.md,
          gap: spacing.xs,
        }}
        ListHeaderComponent={
          <View
            style={{
              height: LIST_HEADER_HEIGHT,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: spacing.sm,
            }}>
            <Text variant="subtitle" style={[MEDIUM, { flex: 1 }]}>
              Priorités
            </Text>
            <Text variant="caption" color="textMuted">
              Sans protection
            </Text>
          </View>
        }
        ListEmptyComponent={<EmptyState title="Aucun secteur" icon="map-outline" />}
        renderItem={({ item }) => (
          <SectorRow
            sector={item}
            selected={item.id === selection?.id}
            onPress={() => toggleRow(item.id)}
            onOpen={() => openSector(item.id)}
          />
        )}
      />
    </Screen>
  );
}
