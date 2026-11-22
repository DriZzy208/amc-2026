import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';

import type { AddressKey } from '@/shared/domain';
import { useTheme } from '@/shared/theme';
import { EmptyState, LoadingState } from '@/shared/ui';

import { useActionPlan } from '../hooks';
import { ActionCard } from './ActionCard';
import { HOME_BUTTON_CLEARANCE } from './HomeButton';
import { NotFoundNotice } from './NotFoundNotice';

export function ActionPlanSection({
  addressKey,
  actionId,
}: {
  addressKey: AddressKey;
  actionId?: string;
}) {
  const { spacing } = useTheme();
  // A linked gesture must remain readable even after its corresponding work is completed.
  const plan = useActionPlan(addressKey, Boolean(actionId));
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [target, setTarget] = useState<{ id: string; y: number } | null>(null);
  const reached = useRef<string | null>(null);
  const scrollToTarget = useCallback(() => {
    if (target && target.id === actionId && reached.current !== actionId && scroll.current) {
      scroll.current.scrollTo({ y: target.y, animated: true });
      reached.current = actionId;
    }
  }, [target, actionId]);
  useEffect(() => {
    const frame = requestAnimationFrame(scrollToTarget);
    return () => cancelAnimationFrame(frame);
  }, [scrollToTarget]);

  if (plan.isPending) return <LoadingState />;
  if (plan.error) {
    return (
      <NotFoundNotice
        title="Plan d’action indisponible"
        cause={`Le plan dépend de l’année et des permis du bâtiment. ${plan.error.message}`}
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
        gap: spacing.md,
        flexGrow: 1,
        paddingBottom: HOME_BUTTON_CLEARANCE,
      }}>
      {plan.data?.length === 0 ? (
        <EmptyState
          title="Aucun geste urgent"
          message="Le risque connu pour cette adresse ne demande pas de travaux prioritaires."
          icon="shield"
        />
      ) : null}
      {/* The rule engine bounds the plan to five cards. */}
      {plan.data?.map((action, index) => (
        <View
          key={action.id}
          onLayout={(event) => {
            if (action.id === actionId) setTarget({ id: action.id, y: event.nativeEvent.layout.y });
          }}>
          <ActionCard action={action} position={index + 1} />
        </View>
      ))}
    </ScrollView>
  );
}
