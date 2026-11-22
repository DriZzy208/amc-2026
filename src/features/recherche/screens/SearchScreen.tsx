import type { UseQueryResult } from '@tanstack/react-query';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, LayoutAnimation, View, Button } from 'react-native';

import { confirmHomeReplacement, useSetHome } from '@/features/carnet';
import type { AddressKey, AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { AddressRow } from '../components/AddressRow';
import { BrandMark } from '../components/BrandMark';
import { HowToSteps } from '../components/HowToSteps';
import { NearestAddressButton } from '../components/NearestAddressButton';
import { SearchField } from '../components/SearchField';
import { MIN_QUERY_LENGTH, useAddressSearch, useSuggestedAddresses } from '../hooks';

function ListState({ query }: { query: UseQueryResult<AddressRecord[]> }) {
  if (query.isPending) return <LoadingState />;
  if (query.error) return <ErrorState error={query.error} onRetry={query.refetch} />;
  return <EmptyState title="Aucune adresse trouvée" icon="search" />;
}

export function SearchScreen({ previous }: { previous?: AddressKey } = {}) {
  const { spacing } = useTheme();
  const { q } = useLocalSearchParams<{ q?: string }>(); // address sent by another screen/script
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const setHome = useSetHome();
  const searching = text.trim().length >= MIN_QUERY_LENGTH;
  const search = useAddressSearch(text);
  const suggested = useSuggestedAddresses();
  const list = searching ? search : suggested;
  const showSuggestions = searching || focused;
  const idle = !previous && !showSuggestions;

  // Searches for the address text, then opens the first result.
  function openAddress(address: string) {
    setText(address);
    setPending(address);
  }

  // Auto-open when an address arrives as ?q=...
  useEffect(() => {
    if (q) openAddress(q);
  }, [q]);

  // Waits for fresh results, then opens the first one, once.
  useEffect(() => {
    if (pending === null) return;
    if (text !== pending) return;
    if (!searching) return;
    if (search.isPending || search.isFetching) return;
    const first = search.data?.[0];
    setPending(null);
    if (first) router.push({ pathname: '/batiment/[key]', params: { key: first.key } });
  }, [pending, text, searching, search.isPending, search.isFetching, search.data]);

  function changeFocus(next: boolean) {
    if (!previous && !searching && next !== focused) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setFocused(next);
  }

  function selectAddress(address: AddressRecord) {
    if (setHome.isPending) return;
    if (!previous) {
      return router.push({ pathname: '/batiment/[key]', params: { key: address.key } });
    }
    if (address.key === previous) return router.dismissTo('/carnet');
    setHome.reset();
    confirmHomeReplacement(previous, address.key, () =>
      setHome.mutate(
        { previous, key: address.key },
        { onSuccess: () => router.dismissTo('/carnet') },
      ),
    );
  }

  function test() {
    router.push('/recherche/PositionOnGligingMap');
  }

  return (
    <Screen padded={false}>
      {previous ? <Stack.Screen options={{ title: 'Choisir une nouvelle adresse' }} /> : null}
      <FlatList
        data={showSuggestions ? list.data : []}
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
            />
            {idle ? <HowToSteps /> : null}
            {previous ? <NearestAddressButton selecting onFound={selectAddress} /> : null}
            {setHome.isPending ? <LoadingState label="Changement de maison…" /> : null}
            {setHome.error ? (
              <Text accessibilityRole="alert" color="danger">
                {setHome.error.message}
              </Text>
            ) : null}
            {showSuggestions ? (
              <Text variant="caption" color="textMuted" bold>
                {searching ? 'Résultats' : 'Suggestions'}
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={showSuggestions ? <ListState query={list} /> : undefined}
        renderItem={({ item }) => <AddressRow address={item} onPress={() => selectAddress(item)} />}
      />
      <Button onPress={test} title="Sélectionner sur la carte" color="#841584" />
    </Screen>
  );
}
