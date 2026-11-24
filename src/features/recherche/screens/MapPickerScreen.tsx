import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBrand } from '@/shared/brand';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Card, Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { useAddressAt } from '../hooks';
import { BOROUGH_NAMES } from '../types';

// Close enough to tell one building from its neighbours under the pin.
const ZOOM_DELTA = 0.004;
const PIN_SIZE = 44;

/**
 * Pick an address by moving the map under a fixed pin. "Choisir" goes back to the search screen it
 * came from, which then opens the building or offers it as the new home.
 */
export function MapPickerScreen({ previous }: { previous?: AddressKey }) {
  const { colors, spacing, dark } = useTheme();
  const brand = useBrand();
  const insets = useSafeAreaInsets();
  const [center, setCenter] = useState<{ latitude: number; longitude: number } | null>(null);
  const [moving, setMoving] = useState(false);
  const [cardHeight, setCardHeight] = useState(0);
  // Keeps the Apple Maps logo and legal notice visible above the card.
  const covered = { top: 0, left: 0, right: 0, bottom: cardHeight + insets.bottom + spacing.lg };
  const address = useAddressAt(center);
  const found = address.data ?? null;
  const looking = moving || address.isFetching || center === null;

  function choose() {
    if (!found) return;
    if (previous) {
      router.dismissTo({ pathname: '/carnet/choisir', params: { previous, picked: found.key } });
    } else {
      router.dismissTo({ pathname: '/recherche', params: { picked: found.key } });
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* No header bar: only the back button, floating over the map. */}
      <Stack.Screen options={{ title: '', headerTransparent: true }} />
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={{ ...brand.map, latitudeDelta: ZOOM_DELTA, longitudeDelta: ZOOM_DELTA }}
        userInterfaceStyle={dark ? 'dark' : 'light'}
        showsCompass={false}
        legalLabelInsets={covered}
        appleLogoInsets={covered}
        // Shops and landmarks would compete with the buildings being picked.
        showsPointsOfInterests={false}
        onMapReady={() =>
          setCenter({ latitude: brand.map.latitude, longitude: brand.map.longitude })
        }
        onRegionChange={() => setMoving(true)}
        onRegionChangeComplete={(region) => {
          setMoving(false);
          setCenter({ latitude: region.latitude, longitude: region.longitude });
        }}
      />

      {/* The pin's tip sits on the map's center. */}
      <View
        pointerEvents="none"
        style={{
          ...StyleSheet.absoluteFill,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View style={{ marginBottom: PIN_SIZE }}>
          <Icon name="location" size={PIN_SIZE} color="primary" />
        </View>
      </View>

      <Card
        onLayout={(event) => setCardHeight(event.nativeEvent.layout.height)}
        style={{
          position: 'absolute',
          left: spacing.lg,
          right: spacing.lg,
          bottom: insets.bottom + spacing.lg,
          gap: spacing.md,
          shadowColor: colors.text,
          shadowOpacity: 0.15,
          shadowRadius: spacing.md,
          shadowOffset: { width: 0, height: spacing.xs },
        }}>
        <View style={{ gap: spacing.xs, minHeight: spacing.xxl + spacing.md }}>
          {found ? (
            <>
              <Text bold numberOfLines={1}>
                {found.civic} {found.street}
              </Text>
              <Text variant="caption" color="textMuted">
                {BOROUGH_NAMES[found.borough]}
              </Text>
            </>
          ) : (
            <Text color="textMuted">
              {looking
                ? t('Recherche…', 'Searching…')
                : t(
                    'Aucune adresse ici. Déplace la carte sur un bâtiment.',
                    'No address here. Move the map over a building.',
                  )}
            </Text>
          )}
        </View>
        <Button
          title={
            previous
              ? t('Choisir cette maison', 'Choose this home')
              : t('Voir ce bâtiment', 'View this building')
          }
          fullWidth
          disabled={!found || moving}
          onPress={choose}
        />
      </Card>
    </View>
  );
}
