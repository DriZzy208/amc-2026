import { router } from 'expo-router';
import { FlatList } from 'react-native';

import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { SectorMap } from '../components/SectorMap';
import { SectorRow } from '../components/SectorRow';
import { usePrioritySectors, useSectorShapes } from '../hooks';

function openSector(id: string) {
  router.push({ pathname: '/ville/secteur/[id]', params: { id } });
}

export function CityMapScreen() {
  const { spacing } = useTheme();
  const sectors = usePrioritySectors();
  const shapes = useSectorShapes();

  if (sectors.isPending || shapes.isPending) return <LoadingState />;
  if (sectors.error) return <ErrorState error={sectors.error} onRetry={sectors.refetch} />;
  if (shapes.error) return <ErrorState error={shapes.error} onRetry={shapes.refetch} />;

  return (
    <Screen padded={false}>
      <SectorMap shapes={shapes.data} sectors={sectors.data} onSelect={openSector} />
      <FlatList
        data={sectors.data}
        keyExtractor={(sector) => sector.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListHeaderComponent={<Text variant="subtitle">Secteurs prioritaires</Text>}
        ListEmptyComponent={<EmptyState title="Aucun secteur" icon="map-outline" />}
        renderItem={({ item }) => <SectorRow sector={item} onPress={() => openSector(item.id)} />}
      />
    </Screen>
  );
}
