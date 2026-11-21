import type { UseQueryResult } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';

import type { AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, ErrorState, Input, LoadingState, Screen, Text } from '@/shared/ui';

import { AddressRow } from '../components/AddressRow';
import { NearestAddressButton } from '../components/NearestAddressButton';
import { MIN_QUERY_LENGTH, useAddressSearch, useSuggestedAddresses } from '../hooks';

function openAddress(address: AddressRecord) {
  router.push({ pathname: '/batiment/[key]', params: { key: address.key } });
}

function ListState({ query }: { query: UseQueryResult<AddressRecord[]> }) {
  if (query.isPending) return <LoadingState />;
  if (query.error) return <ErrorState error={query.error} onRetry={query.refetch} />;
  return <EmptyState title="Aucune adresse trouvée" icon="search-outline" />;
}

export function SearchScreen() {
  const { spacing } = useTheme();
  const [text, setText] = useState('');
  const searching = text.trim().length >= MIN_QUERY_LENGTH;
  const search = useAddressSearch(text);
  const suggested = useSuggestedAddresses();
  const list = searching ? search : suggested;

  return (
    <Screen padded={false}>
      <FlatList
        data={list.data}
        keyExtractor={(address) => address.key}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, padding: spacing.lg, gap: spacing.md }}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Text variant="title">Rechercher</Text>
            <Input
              value={text}
              onChangeText={setText}
              placeholder="Ex. 3767 rue de Mentana"
              autoCorrect={false}
              returnKeyType="search"
            />
            <NearestAddressButton onFound={openAddress} />
            <Text variant="subtitle">{searching ? 'Résultats' : 'Adresses à essayer'}</Text>
          </View>
        }
        ListEmptyComponent={<ListState query={list} />}
        renderItem={({ item }) => <AddressRow address={item} onPress={() => openAddress(item)} />}
      />
    </Screen>
  );
}
