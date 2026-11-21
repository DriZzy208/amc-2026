import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, Text } from '@/shared/ui';

/** "Nothing found" with its cause, and a retry button when the cause is a failed request. */
export function NotFoundNotice({
  title,
  cause,
  onRetry,
}: {
  title: string;
  cause: string;
  onRetry?: () => void;
}) {
  const { colors, spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Ionicons
          name={onRetry ? 'cloud-offline-outline' : 'search-outline'}
          size={20}
          color={onRetry ? colors.danger : colors.textMuted}
        />
        <Text bold>{title}</Text>
      </View>
      <Text color="textMuted">{cause}</Text>
      {onRetry ? (
        <Button
          title="Réessayer"
          variant="ghost"
          style={{ paddingHorizontal: 0 }}
          onPress={onRetry}
        />
      ) : null}
    </View>
  );
}
