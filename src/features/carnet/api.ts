import AsyncStorage from '@react-native-async-storage/async-storage';

import type { ActionId, AddressKey, Work } from '@/shared/domain';

// The owner's record lives on the phone only (no account). This is the only file that touches AsyncStorage.
const STORAGE = {
  home: 'carnet:home',
  works: 'carnet:works',
  doneActions: (key: AddressKey) => `carnet:done:${key}`,
} as const;

async function readJson<T>(storageKey: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(storageKey);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

function writeJson(storageKey: string, value: unknown): Promise<void> {
  return AsyncStorage.setItem(storageKey, JSON.stringify(value));
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function getHome(): Promise<AddressKey | null> {
  return AsyncStorage.getItem(STORAGE.home);
}

export async function setHome(key: AddressKey): Promise<void> {
  await AsyncStorage.setItem(STORAGE.home, key);
}

/** All declared works, newest first. Filtered by address when `key` is given. */
export async function listWorks(key?: AddressKey): Promise<Work[]> {
  const works = await readJson<Work[]>(STORAGE.works, []);
  return works
    .filter((w) => key === undefined || w.key === key)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function addWork(input: Omit<Work, 'id' | 'createdAt'>): Promise<Work> {
  const works = await readJson<Work[]>(STORAGE.works, []);
  const work: Work = { ...input, id: newId(), createdAt: new Date().toISOString() };
  await writeJson(STORAGE.works, [...works, work]);
  return work;
}

export async function deleteWork(id: string): Promise<void> {
  const works = await readJson<Work[]>(STORAGE.works, []);
  await writeJson(
    STORAGE.works,
    works.filter((w) => w.id !== id),
  );
}

export async function getDoneActions(key: AddressKey): Promise<ActionId[]> {
  return readJson<ActionId[]>(STORAGE.doneActions(key), []);
}

export async function toggleActionDone(key: AddressKey, actionId: ActionId): Promise<ActionId[]> {
  const done = await getDoneActions(key);
  const next = done.includes(actionId) ? done.filter((id) => id !== actionId) : [...done, actionId];
  await writeJson(STORAGE.doneActions(key), next);
  return next;
}
