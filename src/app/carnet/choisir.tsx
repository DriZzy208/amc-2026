import { useLocalSearchParams } from 'expo-router';

import { SearchScreen } from '@/features/recherche';

export default function ChooseHomeRoute() {
  const { previous } = useLocalSearchParams<{ previous?: string }>();
  return <SearchScreen previous={previous} />;
}
