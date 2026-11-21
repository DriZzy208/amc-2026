import type { WorkType } from '@/shared/domain';

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  backflow: 'Clapet antiretour',
  'sump-pump': 'Pompe submersible',
  barrier: 'Batardeau',
  drain: 'Drain français',
  foundation: 'Fondations',
  roof: 'Toiture',
  other: 'Autre',
};
