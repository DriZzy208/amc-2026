import type { Permit, PermitCategory, Verification, Work, WorkType } from '@/shared/domain';

// Which permit categories can confirm a declared work.
const MATCHING_CATEGORIES: Record<WorkType, PermitCategory[]> = {
  backflow: ['backflow'],
  'sump-pump': ['backflow', 'drain', 'waterproofing'],
  barrier: ['waterproofing'],
  drain: ['drain'],
  foundation: ['foundation', 'waterproofing'],
  roof: ['roof'],
  other: [],
};

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

/** A declared work is "permit-verified" when a permit of a matching category was issued within ±1 year. */
export function verifyWork(work: Work, permits: Permit[]): Verification {
  const categories = MATCHING_CATEGORIES[work.type];
  const workTime = new Date(work.date).getTime();
  const verified = permits.some(
    (p) =>
      categories.includes(p.category) &&
      Math.abs(new Date(p.date).getTime() - workTime) <= ONE_YEAR_MS,
  );
  return verified ? 'permit-verified' : 'declared';
}
