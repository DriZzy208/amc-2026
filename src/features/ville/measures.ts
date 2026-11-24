import type { Risk } from '@/shared/domain';
import type { Localized } from '@/shared/i18n';

/** Measures of the building action plan that a campaign can target, or all of them together. */
export type Measure = 'all' | 'backflow' | 'pump' | 'barrier' | 'diagnosis';

export const MEASURES: { id: Measure; label: Localized; available: boolean }[] = [
  { id: 'all', label: { fr: 'Toutes les mesures', en: 'All measures' }, available: true },
  { id: 'backflow', label: { fr: 'Clapet antiretour', en: 'Backwater valve' }, available: true },
  { id: 'pump', label: { fr: 'Pompe avec batterie', en: 'Pump with battery' }, available: true },
  { id: 'barrier', label: { fr: 'Batardeau', en: 'Flood barrier' }, available: true },
  {
    id: 'diagnosis',
    label: { fr: 'Diagnostic de résilience', en: 'Resilience assessment' },
    available: true,
  },
];

/**
 * Measures the building sheet would recommend at this address. Same thresholds as the rules of
 * src/features/batiment/actionPlan.ts: keep both in sync. Known backflow valves are only counted
 * per sector (permits), so they are taken off later.
 */
export function measuresFor(risk: Risk): Exclude<Measure, 'all'>[] {
  const measures: Exclude<Measure, 'all'>[] = [];
  if (risk.rain >= 3) measures.push('backflow');
  if (risk.rain >= 4) measures.push('pump');
  if (risk.basin) measures.push('barrier');
  if (risk.flood >= 2) measures.push('diagnosis');
  return measures;
}
