import { Stack } from 'expo-router';
import { View } from 'react-native';

import { riskLabel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { ProtectionCard } from '../components/ProtectionCard';
import { RiskDot } from '../components/RiskDot';
import { useSector } from '../hooks';
import { BOROUGH_NAMES, formatCount, hasPermitData, protectedShare } from '../sector';
import { FIGURE, MEDIUM } from '../textStyles';

// Below this share of protected buildings, a sector is worth a targeted subsidy campaign.
const PRIORITY_THRESHOLD = 0.25;

export function SectorScreen({ id }: { id: string }) {
  const { colors, spacing } = useTheme();
  const { data, isPending, error, refetch } = useSector(id);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const borough = BOROUGH_NAMES[data.borough];

  return (
    <Screen scroll edges={[]}>
      {/* An opaque header stops the scrolled content from showing through it on iOS. */}
      <Stack.Screen
        options={{
          title: data.name,
          headerTransparent: false,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
        }}
      />
      <Text color="textMuted">
        {hasPermitData(data) && protectedShare(data) < PRIORITY_THRESHOLD
          ? `${borough} · Prioritaire`
          : borough}
      </Text>
      <ProtectionCard sector={data} />
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Card style={{ flex: 1 }}>
          <Text variant="caption" color="textMuted">
            Risque pluie
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <RiskDot level={data.rainRisk} />
            <Text variant="subtitle" style={[MEDIUM, FIGURE]}>
              {riskLabel(data.rainRisk)} · {data.rainRisk}/5
            </Text>
          </View>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text variant="caption" color="textMuted">
            Appels pompiers
          </Text>
          <Text variant="subtitle" style={[MEDIUM, FIGURE]}>
            {formatCount(data.pastFloodCalls)}
          </Text>
        </Card>
      </View>
    </Screen>
  );
}
