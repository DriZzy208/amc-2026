import { router } from 'expo-router';
import { View } from 'react-native';

import { buildingType, useAddress, useBuilding } from '@/features/batiment';
import { civicLabel, type AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, EmptyState, ErrorState, LoadingState, Screen } from '@/shared/ui';

import { buildingKind, FicheScene } from '../components/FicheScene';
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
  const { spacing } = useTheme();
  const address = useAddress(addressKey);
  // The drawing waits for nothing: an unknown type draws an apartment building.
  const building = useBuilding(addressKey).data;
  const kind = buildingKind(building ? buildingType(building.usage, building.units) : null);

  if (address.isPending) return <LoadingState />;
  if (address.error) return <ErrorState error={address.error} onRetry={address.refetch} />;

  const params = { key: addressKey };

  return (
    <Screen scroll>
      <View style={{ gap: spacing.md }}>
        <FicheScene
          title={`${civicLabel(address.data)} ${address.data.street}`}
          kind={kind}
          onEnter={() => router.push({ pathname: '/batiment/[key]', params })}
        />
        <ResilienceCard addressKey={addressKey} />
      </View>
    </Screen>
  );
}
