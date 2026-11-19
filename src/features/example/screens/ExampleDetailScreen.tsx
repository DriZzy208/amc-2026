import { Stack } from 'expo-router';

import { ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { useItem } from '../hooks';

export function ExampleDetailScreen({ id }: { id: string }) {
  const { data, isPending, error, refetch } = useItem(id);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Screen scroll edges={[]}>
      <Stack.Screen options={{ title: data.title }} />
      <Text variant="title">{data.title}</Text>
      <Text>{data.description}</Text>
      <Text variant="caption" color="textMuted">
        {new Date(data.createdAt).toLocaleString('fr-CA')}
      </Text>
    </Screen>
  );
}
