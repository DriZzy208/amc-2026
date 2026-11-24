import { View } from 'react-native';

import { useTheme } from '@/shared/theme';
import { Button, Icon, Text } from '@/shared/ui';
import { t } from '@/shared/i18n';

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
  const { spacing } = useTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon
          name={onRetry ? 'offline' : 'search'}
          size={20}
          color={onRetry ? 'danger' : 'textMuted'}
        />
        <Text bold>{title}</Text>
      </View>
      <Text color="textMuted">{cause}</Text>
      {onRetry ? (
        <Button
          title={t('Réessayer', 'Try again')}
          variant="ghost"
          style={{ paddingHorizontal: 0 }}
          onPress={onRetry}
        />
      ) : null}
    </View>
  );
}
