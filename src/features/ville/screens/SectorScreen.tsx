import { Stack } from 'expo-router';
import { View } from 'react-native';

import { riskLabel } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { ProtectionCard } from '../components/ProtectionCard';
import { RiskDot } from '../components/RiskDot';
import { useSector, useSectorStats } from '../hooks';
import { BOROUGH_NAMES, formatCount, hasPermitData, protectedShare } from '../sector';
import { FIGURE, MEDIUM } from '../textStyles';

// Below this share of protected buildings, a sector is worth a targeted subsidy campaign.
const PRIORITY_THRESHOLD = 0.25;

export function SectorScreen({ id }: { id: string }) {
  const { colors, spacing } = useTheme();
  const { data, isPending, error, refetch } = useSector(id);
  // Flood level with the building sheet's model (median of the addresses), not the raw rain class.
  const flood = useSectorStats().data?.get(id)?.levels.flood;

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
          ? `${borough} · ${t('Prioritaire', 'Priority')}`
          : borough}
      </Text>
      <ProtectionCard sector={data} level={flood} />
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Card style={{ flex: 1 }}>
          <Text variant="caption" color="textMuted">
            {t('Inondation', 'Flooding')}
          </Text>
          {flood === undefined ? (
            <Text variant="subtitle">—</Text>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <RiskDot level={flood} />
              <Text variant="subtitle" style={[MEDIUM, FIGURE]}>
                {riskLabel(flood)} · {flood}/5
              </Text>
            </View>
          )}
        </Card>
        <Card style={{ flex: 1 }}>
          <Text variant="caption" color="textMuted">
            {t('Appels pompiers', 'Fire calls')}
          </Text>
          <Text variant="subtitle" style={[MEDIUM, FIGURE]}>
            {formatCount(data.pastFloodCalls)}
          </Text>
        </Card>
      </View>
    </Screen>
  );
}
