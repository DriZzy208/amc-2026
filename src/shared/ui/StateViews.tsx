import { ActivityIndicator, View } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Button } from './Button';
import { Icon } from './Icon';
import type { IconName } from './icons/names';
import { Text } from './Text';

function Centered({ children }: { children: React.ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.md,
        padding: spacing.xl,
      }}>
      {children}
    </View>
  );
}

export function LoadingState({ label }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <Centered>
      <ActivityIndicator color={colors.primary} />
      {label ? <Text color="textMuted">{label}</Text> : null}
    </Centered>
  );
}

export function EmptyState({
  title,
  message,
  icon = 'empty',
}: {
  title: string;
  message?: string;
  icon?: IconName;
}) {
  return (
    <Centered>
      <Icon name={icon} size={40} color="textMuted" />
      <Text variant="subtitle" center>
        {title}
      </Text>
      {message ? (
        <Text color="textMuted" center>
          {message}
        </Text>
      ) : null}
    </Centered>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Une erreur est survenue.';
  return (
    <Centered>
      <Icon name="error" size={40} color="danger" />
      <Text color="textMuted" center>
        {message}
      </Text>
      {onRetry ? <Button title="Réessayer" variant="secondary" onPress={onRetry} /> : null}
    </Centered>
  );
}
