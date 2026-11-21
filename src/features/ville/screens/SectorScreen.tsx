import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { View } from 'react-native';

import { riskColor, riskLabel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { ProtectionCard } from '../components/ProtectionCard';
import { useSector } from '../hooks';
import { BOROUGH_NAMES, formatCount, protectedShare } from '../sector';

// Below this share of protected buildings, a sector is worth a targeted subsidy campaign.
const PRIORITY_THRESHOLD = 0.25;

export function SectorScreen({ id }: { id: string }) {
  const { colors, spacing, fontSize } = useTheme();
  const { data, isPending, error, refetch } = useSector(id);

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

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
      <Text color="textMuted">{BOROUGH_NAMES[data.borough]}</Text>
      {protectedShare(data) < PRIORITY_THRESHOLD ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <Ionicons name="flag" size={fontSize.body} color={colors.danger} />
          <Text bold color="danger" style={{ flex: 1 }}>
            Secteur prioritaire pour une campagne de subventions
          </Text>
        </View>
      ) : null}
      <ProtectionCard sector={data} />
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Card style={{ flex: 1 }}>
          <Text variant="caption" color="textMuted">
            Risque pluie
          </Text>
          <Text variant="subtitle" color={riskColor(data.rainRisk)}>
            {riskLabel(data.rainRisk)}
          </Text>
          <Text variant="caption" color="textMuted">
            {data.rainRisk} sur 5
          </Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text variant="caption" color="textMuted">
            Pompiers
          </Text>
          <Text variant="subtitle">{formatCount(data.pastFloodCalls)}</Text>
          <Text variant="caption" color="textMuted">
            interventions pour inondation
          </Text>
        </Card>
      </View>
    </Screen>
  );
}
