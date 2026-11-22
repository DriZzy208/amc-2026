import type { Risk } from '@/shared/domain';

/** Measures of the building action plan that a campaign can target, or all of them together. */
export type Measure = 'all' | 'backflow' | 'pump' | 'barrier' | 'diagnosis';

export const MEASURES: { id: Measure; label: string; available: boolean }[] = [
  { id: 'all', label: 'Toutes les mesures', available: true },
  { id: 'backflow', label: 'Clapet antiretour', available: true },
  { id: 'pump', label: 'Pompe avec batterie', available: true },
  { id: 'barrier', label: 'Batardeau', available: true },
  { id: 'diagnosis', label: 'Diagnostic de résilience', available: true },
];

export function measureLabel(id: Measure): string {
  return MEASURES.find((measure) => measure.id === id)?.label ?? '';
}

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
