import type { ActionId, AddressKey, WorkType } from '@/shared/domain';

import type { CarnetWork } from './types';

const ACTION_TYPES: Record<ActionId, WorkType> = {
  'backflow-valve': 'backflow',
  barrier: 'barrier',
  'sump-pump': 'sump-pump',
  'drain-check': 'drain',
  'resilience-diagnosis': 'other',
};

export function actionWorkType(actionId: ActionId): WorkType {
  if (!Object.hasOwn(ACTION_TYPES, actionId)) throw new Error('Geste inconnu.');
  return ACTION_TYPES[actionId];
}

export function isActionWork(actionId: string, type: WorkType): actionId is ActionId {
  return Object.hasOwn(ACTION_TYPES, actionId) && ACTION_TYPES[actionId as ActionId] === type;
}

/** Completion is derived from saved works, never from the legacy checkbox keys. */
export function completedActions(key: AddressKey, works: CarnetWork[]): ActionId[] {
  return (Object.keys(ACTION_TYPES) as ActionId[]).filter((actionId) =>
    works.some((work) => {
      if (work.key !== key || work.type !== ACTION_TYPES[actionId]) return false;
      // Generic drain work or "other" does not prove an inspection or a diagnosis.
      return actionId === 'drain-check' || actionId === 'resilience-diagnosis'
        ? work.actionId === actionId
        : true;
    }),
  );
}
