import { useCallback, useEffect, useRef, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';

import type { AddressKey } from '@/shared/domain';
import { EmptyState, LoadingState } from '@/shared/ui';
import { t } from '@/shared/i18n';

import { useActionPlan } from '../hooks';
import { ActionRow } from './ActionRow';
import { HOME_BUTTON_CLEARANCE } from './HomeButton';
import { NotFoundNotice } from './NotFoundNotice';

export function ActionPlanSection({
  addressKey,
  actionId,
}: {
  addressKey: AddressKey;
  actionId?: string;
}) {
  // A linked gesture must remain readable even after its corresponding work is completed.
  const plan = useActionPlan(addressKey, Boolean(actionId));
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef(new Map<string, number>());
  const reached = useRef<string | null>(null);
  const scrollToTarget = useCallback(() => {
    const y = actionId && offsets.current.get(actionId);
    if (actionId && typeof y === 'number' && reached.current !== actionId && scroll.current) {
      scroll.current.scrollTo({ y, animated: true });
      reached.current = actionId;
    }
  }, [actionId]);
  useEffect(() => {
    const frame = requestAnimationFrame(scrollToTarget);
    return () => cancelAnimationFrame(frame);
  }, [scrollToTarget]);

  if (plan.isPending) return <LoadingState />;
  if (plan.error) {
    return (
      <NotFoundNotice
        title={t('Plan d’action indisponible', 'Action plan unavailable')}
        cause={t(
          `Le plan dépend de l’année et des permis du bâtiment. ${plan.error.message}`,
          `The plan depends on the building’s year and permits. ${plan.error.message}`,
        )}
        onRetry={plan.refetch}
      />
    );
  }

  return (
    <ScrollView
      ref={scroll}
      onContentSizeChange={scrollToTarget}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: HOME_BUTTON_CLEARANCE,
      }}>
      {plan.data?.length === 0 ? (
        <EmptyState
          title={t('Aucun travail recommandé', 'No work recommended')}
          message={t(
            'Les données disponibles ne suggèrent aucun travail pour cette adresse.',
            'The available data suggests no work for this address.',
          )}
          icon="shield"
        />
      ) : null}
      {plan.data?.map((action, index, actions) => (
        <View
          key={action.id}
          onLayout={(event) => {
            offsets.current.set(action.id, event.nativeEvent.layout.y);
            if (action.id === actionId) scrollToTarget();
          }}>
          <ActionRow
            action={action}
            first={index === 0}
            last={index === actions.length - 1}
            highlighted={action.id === actionId}
          />
        </View>
      ))}
    </ScrollView>
  );
}
