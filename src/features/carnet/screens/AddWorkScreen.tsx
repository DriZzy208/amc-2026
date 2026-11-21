import { Image } from 'expo-image';
import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerOptions,
} from 'expo-image-picker';
import { router, Stack } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useAddress } from '@/features/batiment';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, ErrorState, Input, LoadingState, Screen, Text } from '@/shared/ui';

import { isWorkDate } from '../api';
import { WorkDateField } from '../components/WorkDateField';
import { useAddWork, useHome } from '../hooks';
import { toWorkDate } from '../workDate';
import { WORK_OPTIONS } from '../workOptions';

const PICKER_OPTIONS: ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
const PREVIEW_HEIGHT = 200;

export function AddWorkScreen({
  addressKey,
  actionId,
}: {
  addressKey?: AddressKey;
  actionId?: string;
}) {
  if (!addressKey) return <ErrorState error={new Error('Adresse manquante.')} />;
  if (actionId && !WORK_OPTIONS.some((option) => option.actionId === actionId))
    return (
      <ErrorState error={new Error('Geste inconnu. Rouvrez le formulaire depuis votre carnet.')} />
    );
  return (
    <WorkForm key={`${addressKey}:${actionId ?? ''}`} addressKey={addressKey} actionId={actionId} />
  );
}

function WorkForm({ addressKey, actionId }: { addressKey: AddressKey; actionId?: string }) {
  const { spacing, radius } = useTheme();
  const address = useAddress(addressKey);
  const home = useHome();
  const addWork = useAddWork();
  const saving = useRef(false);
  const [selection, setSelection] = useState(
    () =>
      WORK_OPTIONS.find((option) => actionId && option.actionId === actionId) ?? WORK_OPTIONS[0],
  );
  const [date, setDate] = useState(() => toWorkDate(new Date()));
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string>();
  const [photoError, setPhotoError] = useState<string>();

  if (address.isPending || home.isPending) return <LoadingState />;
  if (address.error) return <ErrorState error={address.error} onRetry={address.refetch} />;
  if (home.error) return <ErrorState error={home.error} onRetry={home.refetch} />;
  if (home.data !== addressKey)
    return (
      <ErrorState
        error={new Error('Rouvrez le formulaire depuis le carnet de votre maison actuelle.')}
      />
    );

  const dateError = isWorkDate(date) ? undefined : 'Choisissez une date pour les travaux.';

  async function pickPhoto(source: 'library' | 'camera') {
    setPhotoError(undefined);
    try {
      if (source === 'camera' && !(await requestCameraPermissionsAsync()).granted) {
        setPhotoError("L'accès à la caméra est nécessaire pour prendre une photo.");
        return;
      }
      const result =
        source === 'camera'
          ? await launchCameraAsync(PICKER_OPTIONS)
          : await launchImageLibraryAsync(PICKER_OPTIONS);
      if (!result.canceled) setPhotoUri(result.assets[0].uri);
    } catch {
      setPhotoError('Impossible d’ajouter la photo. Réessayez.');
    }
  }

  function save() {
    if (saving.current || dateError) return;
    saving.current = true;
    addWork.mutate(
      {
        key: addressKey,
        type: selection.type,
        actionId: selection.actionId,
        date,
        note: note.trim() || undefined,
        photoUri,
      },
      {
        onSuccess: () => router.back(),
        onError: () => {
          saving.current = false;
        },
      },
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}>
      <Screen scroll edges={['bottom']}>
        <Stack.Screen options={{ title: 'Ajouter des travaux' }} />
        <Text variant="title">
          {address.data.civic} {address.data.street}
        </Text>
        <Text color="textMuted">
          Date d’ajout : {new Date().toLocaleDateString('fr-CA', { dateStyle: 'long' })}
        </Text>
        <Text variant="subtitle">Type de travaux</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {WORK_OPTIONS.map((option) => (
            <Button
              key={option.id}
              title={option.label}
              variant={option.id === selection.id ? 'primary' : 'secondary'}
              onPress={() => setSelection(option)}
            />
          ))}
        </View>
        <Text color="textMuted">
          Les gestes sont marqués réalisés après l’enregistrement du travail correspondant. Pour
          valider une inspection du drain ou un diagnostic, choisissez leur type précis.
        </Text>
        <WorkDateField value={date} onChange={setDate} />
        {dateError ? <Text color="danger">{dateError}</Text> : null}
        <Input
          label="Note"
          value={note}
          onChangeText={setNote}
          placeholder="Entrepreneur, coût, détails…"
          multiline
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Button
            title="Ajouter une photo"
            variant="secondary"
            onPress={() => pickPhoto('library')}
          />
          <Button
            title="Prendre une photo"
            variant="secondary"
            onPress={() => pickPhoto('camera')}
          />
        </View>
        {photoError ? <Text color="danger">{photoError}</Text> : null}
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            contentFit="cover"
            style={{ height: PREVIEW_HEIGHT, borderRadius: radius.md }}
          />
        ) : null}
        {addWork.error ? <Text color="danger">{addWork.error.message}</Text> : null}
        <Button
          title="Enregistrer"
          fullWidth
          loading={addWork.isPending}
          disabled={Boolean(dateError)}
          onPress={save}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}
