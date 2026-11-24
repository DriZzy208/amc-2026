import type { WorkType } from '@/shared/domain';

// Relative path with extension: Node runs this file in api.test.mjs, without the @/ alias.
import { t, type Localized } from '../../shared/i18n/t.ts';

const WORK_TYPE_LABELS: Record<WorkType, Localized> = {
  backflow: { fr: 'Clapet antiretour', en: 'Backwater valve' },
  'sump-pump': { fr: 'Pompe submersible', en: 'Sump pump' },
  barrier: { fr: 'Batardeau', en: 'Flood barrier' },
  drain: { fr: 'Drain français', en: 'French drain' },
  foundation: { fr: 'Fondations', en: 'Foundation' },
  roof: { fr: 'Toiture', en: 'Roof' },
  other: { fr: 'Autre', en: 'Other' },
};

export function workTypeLabel(type: WorkType): string {
  return t(WORK_TYPE_LABELS[type]);
}
