import type { ActionId, WorkType } from '@/shared/domain';

import { WORK_TYPE_LABELS } from './labels.ts';
import type { CarnetWork } from './types';

type WorkOption = { id: string; label: string; type: WorkType; actionId?: ActionId };

export const WORK_OPTIONS: WorkOption[] = [
  {
    id: 'backflow',
    type: 'backflow',
    label: WORK_TYPE_LABELS.backflow,
    actionId: 'backflow-valve',
  },
  {
    id: 'sump-pump',
    type: 'sump-pump',
    label: WORK_TYPE_LABELS['sump-pump'],
    actionId: 'sump-pump',
  },
  { id: 'barrier', type: 'barrier', label: WORK_TYPE_LABELS.barrier, actionId: 'barrier' },
  {
    id: 'drain-check',
    type: 'drain',
    label: 'Inspection du drain français',
    actionId: 'drain-check',
  },
  { id: 'drain', type: 'drain', label: 'Autres travaux de drain français' },
  { id: 'foundation', type: 'foundation', label: WORK_TYPE_LABELS.foundation },
  { id: 'roof', type: 'roof', label: WORK_TYPE_LABELS.roof },
  {
    id: 'resilience-diagnosis',
    type: 'other',
    label: 'Diagnostic de résilience',
    actionId: 'resilience-diagnosis',
  },
  { id: 'other', type: 'other', label: WORK_TYPE_LABELS.other },
];

export function workLabel(work: CarnetWork): string {
  if (!work.actionId) return WORK_TYPE_LABELS[work.type];
  return (
    WORK_OPTIONS.find((option) => option.actionId === work.actionId && option.type === work.type)
      ?.label ?? WORK_TYPE_LABELS[work.type]
  );
}
