import { useLocalSearchParams } from 'expo-router';

import { SearchScreen } from '@/features/recherche';

export default function ChooseHomeRoute() {
  const { previous, candidate } = useLocalSearchParams<{ previous?: string; candidate?: string }>();
  return <SearchScreen previous={previous} initialCandidate={candidate} />;
}
