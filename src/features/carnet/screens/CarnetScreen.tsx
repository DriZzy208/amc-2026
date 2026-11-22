import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useAddress } from '@/features/batiment';
import { civicLabel, type AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, EmptyState, ErrorState, Icon, LoadingState, Screen, Text } from '@/shared/ui';

import { ResilienceCard } from '../components/ResilienceCard';
import { useHome } from '../hooks';

export function CarnetScreen() {
  const { data: home, isPending, error, refetch } = useHome();

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!home) {
    return (
      <Screen scroll style={{ flexGrow: 1, justifyContent: 'center' }}>
        <View>
          <EmptyState icon="home" title="Choisissez votre maison dans Rechercher" />
        </View>
        <Button
          title="Rechercher"
          style={{ alignSelf: 'center' }}
          onPress={() => router.push('/recherche')}
        />
      </Screen>
    );
  }
  return <HomeRecord addressKey={home} />;
}

function HomeRecord({ addressKey }: { addressKey: AddressKey }) {
  const { colors, spacing, radius } = useTheme();
  const address = useAddress(addressKey);

  if (address.isPending) return <LoadingState />;
  if (address.error) return <ErrorState error={address.error} onRetry={address.refetch} />;

  const params = { key: addressKey };

  return (
    <Screen scroll>
      <View style={{ gap: spacing.md }}>
        <Text variant="title">
          {civicLabel(address.data)} {address.data.street}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voir ma fiche"
          onPress={() => router.push({ pathname: '/batiment/[key]', params })}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'stretch',
            gap: spacing.md,
            padding: spacing.lg,
            marginBottom: spacing.sm,
            borderRadius: radius.lg,
            borderWidth: StyleSheet.hairlineWidth * 2,
            borderColor: colors.primary,
            backgroundColor: colors.primarySoft,
            opacity: pressed ? 0.85 : 1,
            transform: [{ scale: pressed ? 0.99 : 1 }],
          })}>
          <View
            style={{
              width: spacing.xxl + spacing.lg,
              height: spacing.xxl + spacing.lg,
              borderRadius: radius.md,
              backgroundColor: colors.background,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Icon name="home" color="primary" size={spacing.xl} />
          </View>
          <Text variant="subtitle" style={{ flex: 1 }}>
            Voir ma fiche
          </Text>
          <Icon name="chevron-right" color="primary" size={spacing.xl} />
        </Pressable>
        <ResilienceCard addressKey={addressKey} />
      </View>
    </Screen>
  );
}
