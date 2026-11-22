import type { ActionId } from '@/shared/domain';
import { useTheme } from '@/shared/theme';

import { Icon } from './Icon';
import type { IconName } from './icons/names';

const ACTION_ICONS: Record<ActionId, IconName> = {
  'backflow-valve': 'backflow-valve',
  'sump-pump': 'sump-pump',
  barrier: 'barrier',
  'drain-check': 'drain',
  'resilience-diagnosis': 'diagnosis',
};

export function WorkActionIcon({ actionId }: { actionId: ActionId }) {
  const { spacing } = useTheme();
  return <Icon name={ACTION_ICONS[actionId]} color="primary" size={spacing.xl} />;
}
