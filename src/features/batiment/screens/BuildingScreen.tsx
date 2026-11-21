import { Stack } from 'expo-router';
import { useState } from 'react';

import type { AddressKey } from '@/shared/domain';
import { ErrorState, LoadingState, Screen } from '@/shared/ui';

import { ActionPlanSection } from '../components/ActionPlanSection';
import { HistorySection } from '../components/HistorySection';
import { HomeButton } from '../components/HomeButton';
import { SectionTabs } from '../components/SectionTabs';
import { SummarySection } from '../components/SummarySection';
import { useAddress } from '../hooks';
import type { BuildingSection } from '../types';

export function BuildingScreen({ addressKey }: { addressKey: AddressKey }) {
  const [section, setSection] = useState<BuildingSection>('summary');
  const { data: address, isPending, error, refetch } = useAddress(addressKey);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: `${address.civic} ${address.street}` }} />
      <HomeButton addressKey={addressKey} />
      <SectionTabs value={section} onChange={setSection} />
      {section === 'summary' && <SummarySection address={address} />}
      {section === 'history' && <HistorySection addressKey={addressKey} />}
      {section === 'plan' && <ActionPlanSection addressKey={addressKey} />}
    </Screen>
  );
}
