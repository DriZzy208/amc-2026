import { mock } from '@/shared/api';

import type { Item } from './types';

// Mocked for now. When the backend exists, only this file changes.
const ITEMS: Item[] = [
  {
    id: '1',
    title: 'Premier item',
    description: 'Chaque feature a son propre api.ts, ses hooks et ses écrans.',
    createdAt: '2026-11-21T09:00:00Z',
  },
  {
    id: '2',
    title: 'Deuxième item',
    description: 'Les écrans ne parlent jamais au backend directement.',
    createdAt: '2026-11-21T10:30:00Z',
  },
];

export const exampleApi = {
  list: () => mock(ITEMS),
  get: async (id: string) => {
    const item = ITEMS.find((i) => i.id === id);
    if (!item) throw new Error('Item introuvable');
    return mock(item);
  },
};
