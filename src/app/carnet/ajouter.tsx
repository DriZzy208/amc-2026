import { useLocalSearchParams } from 'expo-router';

import { AddWorkScreen } from '@/features/carnet';

export default function AddWorkRoute() {
  const { key, actionId } = useLocalSearchParams<{ key: string; actionId?: string }>();
  return <AddWorkScreen addressKey={key} actionId={actionId} />;
}
