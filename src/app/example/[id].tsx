import { useLocalSearchParams } from 'expo-router';

import { ExampleDetailScreen } from '@/features/example';

export default function ExampleDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ExampleDetailScreen id={id} />;
}
