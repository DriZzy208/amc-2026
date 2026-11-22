import { useLocalSearchParams } from 'expo-router';

import { BuildingScreen } from '@/features/batiment';

export default function BuildingRoute() {
  const { key, actionId } = useLocalSearchParams<{ key: string; actionId?: string }>();
  return <BuildingScreen key={`${key}:${actionId ?? ''}`} addressKey={key} actionId={actionId} />;
}
