import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Button } from './Button';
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
  icon = 'file-tray-outline',
}: {
  title: string;
  message?: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useTheme();
  return (
    <Centered>
      <Ionicons name={icon} size={40} color={colors.textMuted} />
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
  const { colors } = useTheme();
  const message = error instanceof Error ? error.message : 'Une erreur est survenue.';
  return (
    <Centered>
      <Ionicons name="alert-circle-outline" size={40} color={colors.danger} />
      <Text color="textMuted" center>
        {message}
      </Text>
      {onRetry ? <Button title="Réessayer" variant="secondary" onPress={onRetry} /> : null}
    </Centered>
  );
}
