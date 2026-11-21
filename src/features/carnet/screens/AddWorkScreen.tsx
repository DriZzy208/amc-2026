import { Image } from 'expo-image';
import {
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerOptions,
} from 'expo-image-picker';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import type { AddressKey, WorkType } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, ErrorState, Input, Screen, Text } from '@/shared/ui';

import { useAddWork } from '../hooks';
import { WORK_TYPE_LABELS } from '../labels';

const WORK_TYPES = Object.keys(WORK_TYPE_LABELS) as WorkType[];
const PICKER_OPTIONS: ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };
const PREVIEW_HEIGHT = 200;

// "en-CA" formats dates as YYYY-MM-DD in the local time zone.
const today = () => new Date().toLocaleDateString('en-CA');
const isValidDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export function AddWorkScreen({ addressKey }: { addressKey?: AddressKey }) {
  const { spacing, radius } = useTheme();
  const addWork = useAddWork();
  const [type, setType] = useState<WorkType>('backflow');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string>();
  const [photoError, setPhotoError] = useState<string>();

  if (!addressKey) return <ErrorState error={new Error('Adresse manquante.')} />;

  const dateError = isValidDate(date) ? undefined : 'Format attendu : AAAA-MM-JJ';

  async function pickPhoto(source: 'library' | 'camera') {
    setPhotoError(undefined);
    if (source === 'camera' && !(await requestCameraPermissionsAsync()).granted) {
      setPhotoError("L'accès à la caméra est nécessaire pour prendre une photo.");
      return;
    }
    const result =
      source === 'camera'
        ? await launchCameraAsync(PICKER_OPTIONS)
        : await launchImageLibraryAsync(PICKER_OPTIONS);
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  function save() {
    if (!addressKey || dateError) return;
    addWork.mutate(
      { key: addressKey, type, date, note: note.trim() || undefined, photoUri },
      { onSuccess: () => router.back() },
    );
  }

  return (
    <Screen scroll edges={[]}>
      <Stack.Screen options={{ title: 'Ajouter des travaux' }} />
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
        label="Date (AAAA-MM-JJ)"
        value={date}
        onChangeText={setDate}
        error={dateError}
        keyboardType="numbers-and-punctuation"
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
        <Button title="Prendre une photo" variant="secondary" onPress={() => pickPhoto('camera')} />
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
  );
}
