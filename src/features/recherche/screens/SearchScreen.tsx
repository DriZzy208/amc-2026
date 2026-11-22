import type { UseQueryResult } from '@tanstack/react-query';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, LayoutAnimation, View } from 'react-native';

import { confirmHomeReplacement, useSetHome } from '@/features/carnet';
import { loadAddress } from '@/shared/data';
import type { AddressKey, AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { AddressRow } from '../components/AddressRow';
import { BrandMark } from '../components/BrandMark';
import { HowToSteps } from '../components/HowToSteps';
import { NearestAddressButton } from '../components/NearestAddressButton';
import { SearchField } from '../components/SearchField';
import {
  MIN_QUERY_LENGTH,
  useAddToHistory,
  useAddressSearch,
  useRemoveFromHistory,
  useSearchHistory,
} from '../hooks';

function openAddress(address: AddressRecord) {
  router.push({ pathname: '/batiment/[key]', params: { key: address.key } });
}

function ListState({
  query,
  history,
}: {
  query: UseQueryResult<AddressRecord[]>;
  history: boolean;
}) {
  if (query.isPending) return <LoadingState />;
  if (query.error) return <ErrorState error={query.error} onRetry={query.refetch} />;
  if (history) {
    return (
      <Text color="textMuted" style={{ textAlign: 'center' }}>
        Aucune recherche récente
      </Text>
    );
  }
  return <EmptyState title="Aucune adresse trouvée" icon="search" />;
}

export function SearchScreen({ previous }: { previous?: AddressKey } = {}) {
  const { spacing } = useTheme();
  // picked: address chosen on the map picker, handed back as a route param.
  const { focus, picked } = useLocalSearchParams<{ focus?: string; picked?: string }>();
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const setHome = useSetHome();
  const searching = text.trim().length >= MIN_QUERY_LENGTH;
  const search = useAddressSearch(text);
  const history = useSearchHistory();
  const addToHistory = useAddToHistory();
  const removeFromHistory = useRemoveFromHistory();
  const list = searching ? search : history;
  // Focused or typing: history/results under the field. Otherwise (main screen): logo, field and
  // short instructions centered on the screen.
  const showList = searching || focused;
  const idle = !previous && !showList;

  function changeFocus(next: boolean) {
    if (!previous && !searching && next !== focused) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setFocused(next);
  }

  function selectAddress(address: AddressRecord) {
    if (setHome.isPending) return;
    addToHistory.mutate(address);
    if (!previous) return openAddress(address);
    if (address.key === previous) return router.dismissTo('/carnet');
    setHome.reset();
    confirmHomeReplacement(previous, address.key, () =>
      setHome.mutate(
        { previous, key: address.key },
        { onSuccess: () => router.dismissTo('/carnet') },
      ),
    );
  }

  function openMap() {
    router.push({ pathname: '/recherche/carte', params: previous ? { previous } : {} });
  }

  // Takes the map's pick once, then clears it so coming back to this screen does not repeat it.
  useEffect(() => {
    if (!picked) return;
    router.setParams({ picked: undefined });
    loadAddress(picked).then((address) => {
      if (address) selectAddress(address);
    });
    // selectAddress only reads the current screen state; the pick is what triggers this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked]);

  return (
    <Screen padded={false}>
      {previous ? <Stack.Screen options={{ title: 'Choisir une nouvelle adresse' }} /> : null}
      <FlatList
        data={showList ? list.data : []}
        keyExtractor={(address) => address.key}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: idle ? 'center' : 'flex-start',
          padding: spacing.lg,
          gap: spacing.xs,
        }}
        ListHeaderComponent={
          <View style={{ gap: idle ? spacing.xl : spacing.lg, paddingBottom: spacing.sm }}>
            {idle ? (
              <BrandMark />
            ) : (
              <Text variant="title">{previous ? 'Nouvelle maison' : 'Rechercher'}</Text>
            )}
            <SearchField
              value={text}
              onChangeText={setText}
              placeholder="Ex. 3767 rue de Mentana"
              autoCorrect={false}
              returnKeyType="search"
              onFocus={() => changeFocus(true)}
              onBlur={() => changeFocus(false)}
              onMapPress={openMap}
              focusSignal={focus}
            />
            {idle ? <HowToSteps /> : null}
            {previous ? <NearestAddressButton selecting onFound={selectAddress} /> : null}
            {setHome.isPending ? <LoadingState label="Changement de maison…" /> : null}
            {setHome.error ? (
              <Text accessibilityRole="alert" color="danger">
                {setHome.error.message}
              </Text>
            ) : null}
            {showList ? (
              <Text variant="caption" color="textMuted" bold>
                {searching ? 'Résultats' : 'Recherches récentes'}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={showList ? <ListState query={list} history={!searching} /> : undefined}
        renderItem={({ item }) => (
          <AddressRow
            address={item}
            onPress={() => selectAddress(item)}
            onRemove={searching ? undefined : () => removeFromHistory.mutate(item.key)}
          />
        )}
      />
    </Screen>
  );
}
