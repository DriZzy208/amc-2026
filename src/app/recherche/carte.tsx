import { useLocalSearchParams } from 'expo-router';

import { MapPickerScreen } from '@/features/recherche';

export default function MapPickerRoute() {
  const { previous } = useLocalSearchParams<{ previous?: string }>();
  return <MapPickerScreen previous={previous} />;
}
