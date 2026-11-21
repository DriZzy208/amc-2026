import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';

import { useTheme } from '@/shared/theme';

import { Button } from './Button';
import { Icon } from './Icon';
import { ICON_NAMES, type IconName } from './icons/names';
import { Text } from './Text';

// Ionicons names are still accepted until every feature passes an IconName.
type LegacyIoniconName = keyof typeof Ionicons.glyphMap;

function isIconName(name: IconName | LegacyIoniconName): name is IconName {
  return (ICON_NAMES as readonly string[]).includes(name);
}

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
  icon?: IconName | LegacyIoniconName;
}) {
  const { colors } = useTheme();
  return (
    <Centered>
      {isIconName(icon) ? (
        <Icon name={icon} size={40} color="textMuted" />
      ) : (
        <Ionicons name={icon} size={40} color={colors.textMuted} />
      )}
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
