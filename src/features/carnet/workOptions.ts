import type { ActionId, WorkType } from '@/shared/domain';

import { t } from '../../shared/i18n/t.ts';

import { workTypeLabel } from './labels.ts';
import type { CarnetWork } from './types';

type WorkOption = { id: string; readonly label: string; type: WorkType; actionId?: ActionId };

// Labels are getters, so they follow the active language.
export const WORK_OPTIONS: WorkOption[] = [
  {
    id: 'backflow',
    type: 'backflow',
    get label() {
      return workTypeLabel('backflow');
    },
    actionId: 'backflow-valve',
  },
  {
    id: 'sump-pump',
    type: 'sump-pump',
    get label() {
      return workTypeLabel('sump-pump');
    },
    actionId: 'sump-pump',
  },
  {
    id: 'barrier',
    type: 'barrier',
    get label() {
      return workTypeLabel('barrier');
    },
    actionId: 'barrier',
  },
  {
    id: 'drain-check',
    type: 'drain',
    get label() {
      return t('Inspection du drain français', 'French drain inspection');
    },
    actionId: 'drain-check',
  },
  {
    id: 'drain',
    type: 'drain',
    get label() {
      return t('Autres travaux de drain français', 'Other French drain work');
    },
  },
  {
    id: 'foundation',
    type: 'foundation',
    get label() {
      return workTypeLabel('foundation');
    },
  },
  {
    id: 'roof',
    type: 'roof',
    get label() {
      return workTypeLabel('roof');
    },
  },
  {
    id: 'resilience-diagnosis',
    type: 'other',
    get label() {
      return t('Diagnostic de résilience', 'Resilience assessment');
    },
    actionId: 'resilience-diagnosis',
  },
  {
    id: 'other',
    type: 'other',
    get label() {
      return workTypeLabel('other');
    },
  },
];

export function workLabel(work: CarnetWork): string {
  if (!work.actionId) return workTypeLabel(work.type);
  return (
    WORK_OPTIONS.find((option) => option.actionId === work.actionId && option.type === work.type)
      ?.label ?? workTypeLabel(work.type)
  );
}
