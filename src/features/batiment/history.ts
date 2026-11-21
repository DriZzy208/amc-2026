import { verifyWork, WORK_TYPE_LABELS } from '@/features/carnet';
import type { Permit, Work } from '@/shared/domain';

import type { HistoryEntry } from './types';

/** Merges City permits and the owner's declared works into one timeline, newest first. */
export function buildHistory(permits: Permit[], works: Work[]): HistoryEntry[] {
  const fromPermits = permits.map<HistoryEntry>((p) => ({
    id: `permit-${p.id}`,
    date: p.date,
    title: p.description || p.type,
    detail: p.type,
    source: 'permit',
  }));
  const fromWorks = works.map<HistoryEntry>((w) => ({
    id: `work-${w.id}`,
    date: w.date,
    title: WORK_TYPE_LABELS[w.type],
    detail: w.note,
    source: verifyWork(w, permits),
  }));
  return [...fromPermits, ...fromWorks].sort((a, b) => b.date.localeCompare(a.date));
}
