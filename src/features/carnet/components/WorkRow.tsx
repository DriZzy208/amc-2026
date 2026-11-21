import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Alert, Pressable, View } from 'react-native';

import type { Work } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, Text } from '@/shared/ui';

import { useDeleteWork } from '../hooks';
import { WORK_TYPE_LABELS } from '../labels';

const THUMBNAIL_SIZE = 64;

// Work dates are calendar dates ("YYYY-MM-DD", parsed as UTC midnight): format in UTC to avoid an off-by-one day.
const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-CA', { dateStyle: 'long', timeZone: 'UTC' });

export function WorkRow({ work }: { work: Work }) {
  const { colors, spacing, radius } = useTheme();
  const deleteWork = useDeleteWork();

  const confirmDelete = () =>
    Alert.alert('Supprimer ce travail ?', WORK_TYPE_LABELS[work.type], [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteWork.mutate(work.id) },
    ]);

  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      {work.photoUri ? (
        <Image
          source={{ uri: work.photoUri }}
          contentFit="cover"
          style={{ width: THUMBNAIL_SIZE, height: THUMBNAIL_SIZE, borderRadius: radius.md }}
        />
      ) : null}
      <View style={{ flex: 1, gap: spacing.xs }}>
        <Text bold>{WORK_TYPE_LABELS[work.type]}</Text>
        <Text variant="caption" color="textMuted">
          {formatDate(work.date)}
        </Text>
        {work.note ? <Text numberOfLines={3}>{work.note}</Text> : null}
        {deleteWork.error ? (
          <Text variant="caption" color="danger">
            {deleteWork.error.message}
          </Text>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Supprimer"
        disabled={deleteWork.isPending}
        hitSlop={spacing.sm}
        onPress={confirmDelete}>
        <Ionicons name="trash-outline" size={22} color={colors.danger} />
      </Pressable>
    </Card>
  );
}
