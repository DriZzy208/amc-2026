import { useLocalSearchParams } from 'expo-router';

import { SectorScreen } from '@/features/ville';

export default function SectorRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SectorScreen id={id} />;
}
