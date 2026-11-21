import type { ActionId, Work } from '@/shared/domain';

// Optional local metadata keeps the shared Work contract unchanged.
export type CarnetWork = Work & { actionId?: ActionId };
export type NewWork = Omit<CarnetWork, 'id' | 'createdAt'>;
