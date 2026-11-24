import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { buildingType, StatIllustration, useAddress, useBuilding } from '@/features/batiment';
import { civicLabel, type AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { buildingKind, FicheScene } from '../components/FicheScene';
import { ResilienceCard } from '../components/ResilienceCard';
import { confirmHomeRemoval } from '../homeSelection';
import { useHome, useRemoveHome } from '../hooks';

const HOUSE_SIZE = 96;

export function CarnetScreen() {
  const { data: home, isPending, error, refetch } = useHome();

  if (isPending) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;
  if (!home) return <NoHome />;
  return <HomeRecord addressKey={home} />;
}

/** No home chosen yet: a small house above a link that opens Rechercher with its field open, centered on the screen. */
function NoHome() {
  const { spacing } = useTheme();

  return (
    <Screen scroll style={{ flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: spacing.lg }}>
        <StatIllustration name="house" size={HOUSE_SIZE} color="primary" />
        <Text color="textMuted" style={{ textAlign: 'center' }}>
          {t(
            'Trouvez votre maison pour commencer votre carnet.',
            'Find your home to start your home log.',
          )}
        </Text>
        <Pressable
          accessibilityRole="link"
          hitSlop={spacing.md}
          // A new value each time, so Rechercher opens its field even when it was already mounted.
          onPress={() => router.push({ pathname: '/recherche', params: { focus: Date.now() } })}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
          <Text variant="subtitle" color="primary" style={{ textDecorationLine: 'underline' }}>
            {t('Rechercher mon adresse', 'Search my address')}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function HomeRecord({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const address = useAddress(addressKey);
  const removeHome = useRemoveHome();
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
        <Button
          title={t('Ce n’est pas ma maison', 'This is not my home')}
          variant="secondary"
          fullWidth
          loading={removeHome.isPending}
          onPress={() => confirmHomeRemoval(addressKey, () => removeHome.mutate(addressKey))}
        />
        {removeHome.error ? (
          <Text accessibilityRole="alert" color="danger">
            {removeHome.error.message}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
