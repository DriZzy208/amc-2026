// Carnet modules, not its index: the index also exports screens that import batiment (require cycle).
import { verifyWork } from '@/features/carnet/verification';
import { workLabel } from '@/features/carnet/workOptions';
import type { Permit, Work } from '@/shared/domain';

import { PERMIT_CATEGORY_LABELS } from './permitCategory';
import type { HistoryEntry } from './types';

/** Merges City permits and the owner's declared works into one timeline, newest first. */
export function buildHistory(permits: Permit[], works: Work[]): HistoryEntry[] {
  const fromPermits = permits.map<HistoryEntry>((p) => ({
    id: `permit-${p.id}`,
    date: p.date,
    title: p.category === 'other' ? p.type || 'Permis' : PERMIT_CATEGORY_LABELS[p.category],
    detail: p.description || undefined,
    source: 'permit',
  }));
  const fromWorks = works.map<HistoryEntry>((w) => ({
    id: `work-${w.id}`,
    date: w.date,
    title: workLabel(w),
    detail: w.note,
    source: verifyWork(w, permits),
  }));
  return [...fromPermits, ...fromWorks].sort((a, b) => b.date.localeCompare(a.date));
}
