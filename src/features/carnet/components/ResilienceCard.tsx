import { router } from 'expo-router';
import { View } from 'react-native';

import { useActionChecklist } from '@/features/batiment';
import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { Button, Card, ErrorState, LoadingState, Text } from '@/shared/ui';

import { useDoneActions, useLegacyDoneActions } from '../hooks';

/** The score and the bounded checklist share one denominator, including completed actions. */
export function ResilienceCard({ addressKey }: { addressKey: AddressKey }) {
  const { spacing } = useTheme();
  const plan = useActionChecklist(addressKey);
  const done = useDoneActions(addressKey);
  const legacy = useLegacyDoneActions(addressKey);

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

  const doneIds = done.data;
  const total = plan.data.length;
  const doneCount = plan.data.filter((action) => doneIds.includes(action.id)).length;
  const percent = total === 0 ? null : Math.round((doneCount / total) * 100);

  return (
    <View style={{ gap: spacing.md }}>
      <Card>
        <Text variant="caption" color="textMuted" bold>
          Progression des gestes
        </Text>
        <Text variant="display" color="primary">
          {percent === null ? '—' : `${percent} %`}
        </Text>
        <Text color="textMuted">
          {total === 0
            ? 'Aucun geste proposé selon les données disponibles'
            : `${doneCount} / ${total} gestes réalisés`}
        </Text>
        <Text variant="caption" color="textMuted">
          Ce suivi repose sur vos travaux déclarés et ne garantit pas la protection du bâtiment.
        </Text>
      </Card>
      <Text variant="subtitle">Les gestes pour ma maison</Text>
      {legacy.data ? (
        <Text color="textMuted">
          Les anciennes coches manuelles ne comptent plus. Vos travaux et photos sont conservés.
          Enregistrez le travail correspondant pour déclarer un geste réalisé.
        </Text>
      ) : null}
      {plan.data.map((action) => {
        const completed = doneIds.includes(action.id);
        return (
          <Card key={action.id}>
            <Text variant="subtitle">{action.title}</Text>
            <Text>{action.why}</Text>
            <Text bold color={completed ? 'success' : 'textMuted'}>
              {completed ? 'Réalisé — travail déclaré' : 'À faire'}
            </Text>
            {!completed ? (
              <Button
                title="Ajouter le travail correspondant"
                variant="secondary"
                onPress={() =>
                  router.push({
                    pathname: '/carnet/ajouter',
                    params: { key: addressKey, actionId: action.id },
                  })
                }
              />
            ) : null}
          </Card>
        );
      })}
    </View>
  );
}
