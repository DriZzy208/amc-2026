import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ActionId, AddressKey, Work } from '@/shared/domain';

import {
  addWork,
  deleteWork,
  getDoneActions,
  getHome,
  listWorks,
  setHome,
  toggleActionDone,
} from './api';

const keys = {
  all: ['carnet'] as const,
  home: ['carnet', 'home'] as const,
  works: (key?: AddressKey) => ['carnet', 'works', key ?? 'all'] as const,
  doneActions: (key: AddressKey) => ['carnet', 'done', key] as const,
};

function useInvalidateCarnet() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: keys.all });
}

export function useHome() {
  return useQuery({ queryKey: keys.home, queryFn: getHome });
}

export function useSetHome() {
  const invalidate = useInvalidateCarnet();
  return useMutation({ mutationFn: (key: AddressKey) => setHome(key), onSuccess: invalidate });
}

export function useWorks(key?: AddressKey) {
  return useQuery({ queryKey: keys.works(key), queryFn: () => listWorks(key) });
}

export function useAddWork() {
  const invalidate = useInvalidateCarnet();
  return useMutation({
    mutationFn: (input: Omit<Work, 'id' | 'createdAt'>) => addWork(input),
    onSuccess: invalidate,
  });
}

export function useDeleteWork() {
  const invalidate = useInvalidateCarnet();
  return useMutation({ mutationFn: (id: string) => deleteWork(id), onSuccess: invalidate });
}

export function useDoneActions(key: AddressKey) {
  return useQuery({ queryKey: keys.doneActions(key), queryFn: () => getDoneActions(key) });
}

export function useToggleActionDone() {
  const invalidate = useInvalidateCarnet();
  return useMutation({
    mutationFn: ({ key, actionId }: { key: AddressKey; actionId: ActionId }) =>
      toggleActionDone(key, actionId),
    onSuccess: invalidate,
  });
}
