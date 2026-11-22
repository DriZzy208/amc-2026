import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ActionId, AddressKey } from '@/shared/domain';

import {
  addWork,
  deleteWork,
  getDoneActions,
  getHome,
  hasLegacyDoneActions,
  listWorks,
  removeHome,
  setHome,
  setActionCompleted,
} from './api';
import type { NewWork } from './types';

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
  const client = useQueryClient();
  const invalidate = useInvalidateCarnet();
  return useMutation({
    mutationFn: (choice: AddressKey | { key: AddressKey; previous: AddressKey }) =>
      typeof choice === 'string' ? setHome(choice) : setHome(choice.key, choice.previous),
    onSuccess: (_, choice) => {
      if (typeof choice !== 'string') {
        client.removeQueries({ queryKey: keys.all, type: 'inactive' });
      }
      client.setQueryData(keys.home, typeof choice === 'string' ? choice : choice.key);
    },
    onSettled: invalidate,
  });
}

export function useRemoveHome() {
  const client = useQueryClient();
  const invalidate = useInvalidateCarnet();
  return useMutation({
    mutationFn: (previous: AddressKey) => removeHome(previous),
    onSuccess: () => {
      client.removeQueries({ queryKey: keys.all, type: 'inactive' });
      client.setQueryData(keys.home, null);
    },
    onSettled: invalidate,
  });
}

export function useWorks(key?: AddressKey) {
  return useQuery({ queryKey: keys.works(key), queryFn: () => listWorks(key) });
}

export function useAddWork() {
  const invalidate = useInvalidateCarnet();
  return useMutation({
    mutationFn: (input: NewWork) => addWork(input),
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

export function useSetActionCompleted(key: AddressKey) {
  const invalidate = useInvalidateCarnet();
  return useMutation({
    mutationFn: ({ actionId, completed }: { actionId: ActionId; completed: boolean }) =>
      setActionCompleted(key, actionId, completed),
    onSuccess: invalidate,
  });
}

export function useLegacyDoneActions(key: AddressKey) {
  return useQuery({
    queryKey: ['carnet', 'legacy-done', key],
    queryFn: () => hasLegacyDoneActions(key),
  });
}
