import type { UseQueryResult } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';

import { confirmHomeReplacement, useSetHome } from '@/features/carnet';
import type { AddressKey, AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { AddressRow } from '../components/AddressRow';
import { BrandMark } from '../components/BrandMark';
import { NearestAddressButton } from '../components/NearestAddressButton';
import { SearchField } from '../components/SearchField';
import { MIN_QUERY_LENGTH, useAddressSearch, useSuggestedAddresses } from '../hooks';

function openAddress(address: AddressRecord) {
  router.push({ pathname: '/batiment/[key]', params: { key: address.key } });
}

function ListState({ query }: { query: UseQueryResult<AddressRecord[]> }) {
  if (query.isPending) return <LoadingState />;
  if (query.error) return <ErrorState error={query.error} onRetry={query.refetch} />;
  return <EmptyState title="Aucune adresse trouvée" icon="search" />;
}

export function SearchScreen({ previous }: { previous?: AddressKey } = {}) {
  const { spacing } = useTheme();
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const setHome = useSetHome();
  const searching = text.trim().length >= MIN_QUERY_LENGTH;
  const search = useAddressSearch(text);
  const suggested = useSuggestedAddresses();
  const list = searching ? search : suggested;
  // Empty and not typing: the brand mark. Focused with no text: the demo addresses as suggestions.
  const showSuggestions = searching || focused;

  function selectAddress(address: AddressRecord) {
    if (setHome.isPending) return;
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

  return (
    <Screen padded={false}>
      {previous ? <Stack.Screen options={{ title: 'Choisir une nouvelle adresse' }} /> : null}
      <FlatList
        data={showSuggestions ? list.data : []}
        keyExtractor={(address) => address.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, padding: spacing.lg, gap: spacing.xs }}
        ListHeaderComponent={
          <View style={{ gap: spacing.lg, paddingBottom: spacing.sm }}>
            <Text variant="title">{previous ? 'Nouvelle maison' : 'Rechercher'}</Text>
            <SearchField
              value={text}
              onChangeText={setText}
              placeholder="Ex. 3767 rue de Mentana"
              autoCorrect={false}
              returnKeyType="search"
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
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
        ListEmptyComponent={showSuggestions ? <ListState query={list} /> : <BrandMark />}
        renderItem={({ item }) => <AddressRow address={item} onPress={() => selectAddress(item)} />}
      />
    </Screen>
  );
}
