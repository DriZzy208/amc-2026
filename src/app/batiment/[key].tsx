import { useLocalSearchParams } from 'expo-router';

import { BuildingScreen } from '@/features/batiment';

export default function BuildingRoute() {
  const { key } = useLocalSearchParams<{ key: string }>();
  return <BuildingScreen addressKey={key} />;
}
