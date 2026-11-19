import { router } from 'expo-router';
import { FlatList } from 'react-native';

import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { ItemCard } from '../components/ItemCard';
import { useItems } from '../hooks';

export function ExampleListScreen() {
  const { spacing } = useTheme();
  const { data, isPending, error, refetch, isRefetching } = useItems();

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Screen padded={false}>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        ListHeaderComponent={<Text variant="title">Exemple</Text>}
        ListEmptyComponent={<EmptyState title="Rien ici" />}
        onRefresh={refetch}
        refreshing={isRefetching}
        renderItem={({ item }) => (
          <ItemCard
            item={item}
            onPress={() => router.push({ pathname: '/example/[id]', params: { id: item.id } })}
          />
        )}
      />
    </Screen>
  );
}
