import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';
import { Platform, View } from 'react-native';

import { useActionChecklist } from '@/features/batiment';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Card, ErrorState, LoadingState, Text } from '@/shared/ui';

import { useDoneActions, useLegacyDoneActions, useSetActionCompleted } from '../hooks';
import { WorkProgressCard } from './WorkProgressCard';
import { WorkSuggestionCard } from './WorkSuggestionCard';

/** The score and the bounded checklist share one denominator, including completed actions. */
export function ResilienceCard({ addressKey }: { addressKey: AddressKey }) {
  const { colors, spacing, radius } = useTheme();
  const plan = useActionChecklist(addressKey);
  const done = useDoneActions(addressKey);
  const legacy = useLegacyDoneActions(addressKey);
  const update = useSetActionCompleted(addressKey);

  if (plan.isPending || done.isPending || legacy.isPending) {
    return (
      <View>
        <LoadingState label="Chargement des gestes…" />
      </View>
    );
  }
  const error = plan.error ?? done.error ?? legacy.error;
  if (error || !plan.data || !done.data) {
    return (
      <Card>
        <Text variant="subtitle">Gestes et progression indisponibles</Text>
        <ErrorState
          error={error ?? new Error('Impossible de calculer les gestes.')}
          onRetry={() => {
            plan.refetch();
            done.refetch();
            legacy.refetch();
          }}
        />
      </Card>
    );
  }

  if (plan.data.length === 0) {
    return (
      <Card>
        <Text color="textMuted">Vous n’avez aucun travail recommandé.</Text>
      </Card>
    );
  }

  const doneIds = done.data;
  const total = plan.data.length;
  const doneCount = plan.data.filter((action) => doneIds.includes(action.id)).length;

  return (
    <View style={{ gap: spacing.md }}>
      <WorkProgressCard completed={doneCount} total={total} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <View
          style={{
            width: spacing.xl,
            height: spacing.xs,
            borderRadius: radius.pill,
            backgroundColor: colors.workProgress,
          }}
        />
        <Text variant="subtitle" style={{ flexShrink: 1 }}>
          Suggestion de travaux
        </Text>
      </View>
      {legacy.data ? (
        <Text color="textMuted">
          Les anciennes coches manuelles ne comptent plus. Vos travaux et photos sont conservés.
          Validez un geste pour enregistrer le travail correspondant.
        </Text>
      ) : null}
      {update.error ? (
        <Text accessibilityRole="alert" color="danger">
          {update.error.message}
        </Text>
      ) : null}
      {plan.data.map((action) => {
        const completed = doneIds.includes(action.id);
        return (
          <WorkSuggestionCard
            key={action.id}
            action={action}
            addressKey={addressKey}
            completed={completed}
            disabled={update.isPending}
            onToggle={() =>
              update.mutate(
                { actionId: action.id, completed: !completed },
                {
                  onSuccess: () => {
                    if (!completed && Platform.OS !== 'web') {
                      // Haptics are optional and must never turn a saved work into an error.
                      void impactAsync(ImpactFeedbackStyle.Medium).catch(() => undefined);
                    }
                  },
                },
              )
            }
          />
        );
      })}
    </View>
  );
}
