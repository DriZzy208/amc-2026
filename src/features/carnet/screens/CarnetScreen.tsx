import { router } from 'expo-router';
import { FlatList, View } from 'react-native';

import { useAddress } from '@/features/batiment';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { ResilienceCard } from '../components/ResilienceCard';
import { WorkRow } from '../components/WorkRow';
import { useHome, useWorks } from '../hooks';

export function CarnetScreen() {
  const { data: home, isPending, error, refetch } = useHome();

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!home) {
    return (
      <Screen scroll style={{ flexGrow: 1, justifyContent: 'center' }}>
        <View>
          <EmptyState icon="home-outline" title="Choisissez votre maison dans Rechercher" />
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
  const { spacing } = useTheme();
  const address = useAddress(addressKey);
  const works = useWorks(addressKey);

  if (address.isPending || works.isPending) return <LoadingState />;
  if (address.error) return <ErrorState error={address.error} onRetry={address.refetch} />;
  if (works.error) return <ErrorState error={works.error} onRetry={works.refetch} />;

  const params = { key: addressKey };

  return (
    <Screen padded={false}>
      <FlatList
        data={works.data}
        keyExtractor={(work) => work.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        onRefresh={works.refetch}
        refreshing={works.isRefetching}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Text variant="title">
              {address.data.civic} {address.data.street}
            </Text>
            <ResilienceCard addressKey={addressKey} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              <Button
                title="Ajouter des travaux"
                onPress={() => router.push({ pathname: '/carnet/ajouter', params })}
              />
              <Button
                title="Voir la fiche"
                variant="secondary"
                onPress={() => router.push({ pathname: '/batiment/[key]', params })}
              />
            </View>
            <Text variant="subtitle">Mes travaux</Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="construct-outline" title="Aucun travail pour l'instant" />
        }
        renderItem={({ item }) => <WorkRow work={item} />}
      />
    </Screen>
  );
}
