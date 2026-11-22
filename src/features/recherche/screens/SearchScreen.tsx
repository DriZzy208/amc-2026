import type { UseQueryResult } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { FlatList, LayoutAnimation, View } from 'react-native';

import { homeLabel, useSetHome } from '@/features/carnet';
import { findAddress } from '@/shared/data';
import type { AddressKey, AddressRecord } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, EmptyState, ErrorState, LoadingState, Screen, Text } from '@/shared/ui';

import { AddressRow } from '../components/AddressRow';
import { BrandMark } from '../components/BrandMark';
import { HowToSteps } from '../components/HowToSteps';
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

export function SearchScreen({
  previous,
  initialCandidate,
}: { previous?: AddressKey; initialCandidate?: AddressKey } = {}) {
  const { spacing } = useTheme();
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [candidate, setCandidate] = useState(() =>
    initialCandidate ? findAddress(initialCandidate) : undefined,
  );
  const setHome = useSetHome();
  const searching = text.trim().length >= MIN_QUERY_LENGTH;
  const search = useAddressSearch(text);
  const suggested = useSuggestedAddresses();
  const list = searching ? search : suggested;
  // Focused or typing: suggestions/results under the field. Otherwise (main screen): logo, field and
  // short instructions centered on the screen.
  const showSuggestions = searching || focused;
  const idle = !previous && !showSuggestions;

  // Animates the field sliding up from the center (and back down) when the idle layout changes.
  function changeFocus(next: boolean) {
    if (!previous && !searching && next !== focused) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setFocused(next);
  }

  function selectAddress(address: AddressRecord) {
    if (!previous) return openAddress(address);
    if (address.key === previous) return router.back();
    setCandidate(address);
  }

  if (previous && candidate) {
    return (
      <Screen scroll edges={['bottom']}>
        <Stack.Screen options={{ title: 'Confirmer la maison' }} />
        <Text variant="subtitle">Maison actuelle</Text>
        <Text>{homeLabel(previous)}</Text>
        <Text variant="subtitle">Nouvelle maison</Text>
        <Text>{homeLabel(candidate.key)}</Text>
        <Text>
          Les travaux, photos du carnet et gestes cochés de votre ancienne maison seront supprimés.
        </Text>
        <Button
          title="Remplacer ma maison"
          variant="danger"
          loading={setHome.isPending}
          disabled={candidate.key === previous}
          onPress={() =>
            setHome.mutate(
              { previous, key: candidate.key },
              {
                onSuccess: () =>
                  router.replace({ pathname: '/batiment/[key]', params: { key: candidate.key } }),
              },
            )
          }
        />
        <Button
          title="Choisir une autre adresse"
          variant="secondary"
          disabled={setHome.isPending}
          onPress={() => {
            setHome.reset();
            setCandidate(undefined);
          }}
        />
        <Button
          title="Annuler"
          variant="ghost"
          disabled={setHome.isPending}
          onPress={() => router.back()}
        />
        {setHome.error ? <Text color="danger">{setHome.error.message}</Text> : null}
      </Screen>
    );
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
    </Screen>
  );
}
