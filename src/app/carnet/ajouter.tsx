import { useLocalSearchParams } from 'expo-router';

import { AddWorkScreen } from '@/features/carnet';

export default function AddWorkRoute() {
  const { key } = useLocalSearchParams<{ key: string }>();
  return <AddWorkScreen addressKey={key} />;
}
