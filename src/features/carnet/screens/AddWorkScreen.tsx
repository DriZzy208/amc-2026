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
import type { AddressKey, WorkType } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, ErrorState, Input, LoadingState, Screen, Text } from '@/shared/ui';

import { isWorkDate } from '../api';
import { useAddWork } from '../hooks';
import { WORK_TYPE_LABELS } from '../labels';

const WORK_TYPES = Object.keys(WORK_TYPE_LABELS) as WorkType[];
const PICKER_OPTIONS: ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
const PREVIEW_HEIGHT = 200;

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function AddWorkScreen({ addressKey }: { addressKey?: AddressKey }) {
  if (!addressKey) return <ErrorState error={new Error('Adresse manquante.')} />;
  return <WorkForm key={addressKey} addressKey={addressKey} />;
}

function WorkForm({ addressKey }: { addressKey: AddressKey }) {
  const { spacing, radius } = useTheme();
  const address = useAddress(addressKey);
  const addWork = useAddWork();
  const saving = useRef(false);
  const [type, setType] = useState<WorkType>('backflow');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string>();
  const [photoError, setPhotoError] = useState<string>();

  if (address.isPending) return <LoadingState />;
  if (address.error) return <ErrorState error={address.error} onRetry={address.refetch} />;

  const dateError = isWorkDate(date) ? undefined : 'Entrez une date valide au format AAAA-MM-JJ.';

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
      { key: addressKey, type, date, note: note.trim() || undefined, photoUri },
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
          {WORK_TYPES.map((workType) => (
            <Button
              key={workType}
              title={WORK_TYPE_LABELS[workType]}
              variant={workType === type ? 'primary' : 'secondary'}
              onPress={() => setType(workType)}
            />
          ))}
        </View>
        <Input
          label="Date des travaux (AAAA-MM-JJ)"
          value={date}
          onChangeText={setDate}
          error={dateError}
          maxLength={10}
        />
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
