import { Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { civicLabel, type AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { ErrorState, LoadingState, Screen } from '@/shared/ui';

import { ActionPlanSection } from '../components/ActionPlanSection';
import { HistorySection } from '../components/HistorySection';
import { HomeButton } from '../components/HomeButton';
import { SectionTabs } from '../components/SectionTabs';
import { SummarySection } from '../components/SummarySection';
import { useAddress } from '../hooks';
import type { BuildingSection } from '../types';

export function BuildingScreen({
  addressKey,
  actionId,
}: {
  addressKey: AddressKey;
  actionId?: string;
}) {
  const { colors, spacing } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const [section, setSection] = useState<BuildingSection>(actionId ? 'plan' : 'summary');
  const { data: address, isPending, error, refetch } = useAddress(addressKey);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <Screen edges={[]} style={{ paddingBottom: 0 }}>
      {/* Opaque header: on iOS 26 the default native header is translucent and the content slid under it. */}
      <Stack.Screen
        options={{
          title: `${civicLabel(address)} ${address.street}`,
          headerTransparent: false,
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
        }}
      />
      <SectionTabs value={section} onChange={setSection} />
      <View style={{ flex: 1 }}>
        {/* The summary stays mounted when another tab is shown: its animations play once and it keeps
            its scroll position. */}
        <View style={{ flex: 1, display: section === 'summary' ? 'flex' : 'none' }}>
          <SummarySection address={address} />
        </View>
        {section === 'history' && <HistorySection addressKey={addressKey} />}
        {section === 'plan' && <ActionPlanSection addressKey={addressKey} actionId={actionId} />}
        {/* Floats over the content, with no footer band: the lists leave room for it at their end. */}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: bottom + spacing.sm }}>
          <HomeButton addressKey={addressKey} />
        </View>
      </View>
    </Screen>
  );
}
