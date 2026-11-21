import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';

import type { ActionId, AddressKey, Work } from '@/shared/domain';

// The owner's record lives on the phone only (no account). This is the only file that touches AsyncStorage.
const STORAGE = {
  home: 'carnet:home',
  works: 'carnet:works',
  doneActions: (key: AddressKey) => `carnet:done:${key}`,
} as const;

// AsyncStorage has no atomic read-modify-write. Keep rapid edits in the order they were made.
let pendingWrite: Promise<unknown> = Promise.resolve();

function enqueueWrite<T>(write: () => Promise<T>): Promise<T> {
  const result = pendingWrite.then(write);
  pendingWrite = result.catch(() => undefined);
  return result;
}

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

/** Date.parse normalizes impossible calendar dates, so check that the ISO date round-trips. */
export function isWorkDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function photoDestination(workId: string, source: File): File {
  return new File(Paths.document, `carnet-photo-${workId}${source.extension}`);
}

function removePhotoCopy(file: File) {
  try {
    if (file.exists) file.delete();
  } catch (error) {
    // The record may already be deleted. A cleanup failure must not undo a successful mutation.
    console.warn('Could not remove a carnet photo', error);
  }
}

export async function getHome(): Promise<AddressKey | null> {
  return AsyncStorage.getItem(STORAGE.home);
}

export function setHome(key: AddressKey): Promise<void> {
  return enqueueWrite(() => AsyncStorage.setItem(STORAGE.home, key));
}

/** All declared works, newest first. Filtered by address when `key` is given. */
export async function listWorks(key?: AddressKey): Promise<Work[]> {
  const works = await readJson<Work[]>(STORAGE.works, []);
  return works
    .filter((w) => key === undefined || w.key === key)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function addWork(input: Omit<Work, 'id' | 'createdAt'>): Promise<Work> {
  return enqueueWrite(async () => {
    if (!isWorkDate(input.date)) throw new Error('Date des travaux invalide.');
    const works = await readJson<Work[]>(STORAGE.works, []);
    const work: Work = { ...input, id: newId(), createdAt: new Date().toISOString() };
    let photoCopy: File | undefined;
    try {
      // Native image pickers return temporary files. The carnet owns a copy in Documents.
      if (work.photoUri && /^(file|content):\/\//.test(work.photoUri)) {
        const source = new File(work.photoUri);
        photoCopy = photoDestination(work.id, source);
        await source.copy(photoCopy);
        work.photoUri = photoCopy.uri;
      }
      await writeJson(STORAGE.works, [...works, work]);
      return work;
    } catch (error) {
      if (photoCopy) removePhotoCopy(photoCopy);
      throw new Error('Impossible d’enregistrer ce travail sur l’appareil.', { cause: error });
    }
  });
}

export function deleteWork(id: string): Promise<void> {
  return enqueueWrite(async () => {
    const works = await readJson<Work[]>(STORAGE.works, []);
    const work = works.find((item) => item.id === id);
    if (!work) return;
    await writeJson(
      STORAGE.works,
      works.filter((item) => item.id !== id),
    );
    if (work.photoUri?.startsWith('file://')) {
      const photo = new File(work.photoUri);
      // Older records may point to the original picker file.
      if (photo.uri === photoDestination(id, photo).uri) removePhotoCopy(photo);
    }
  });
}

export async function getDoneActions(key: AddressKey): Promise<ActionId[]> {
  return readJson<ActionId[]>(STORAGE.doneActions(key), []);
}

export function toggleActionDone(key: AddressKey, actionId: ActionId): Promise<ActionId[]> {
  return enqueueWrite(async () => {
    const done = await getDoneActions(key);
    const next = done.includes(actionId)
      ? done.filter((id) => id !== actionId)
      : [...done, actionId];
    await writeJson(STORAGE.doneActions(key), next);
    return next;
  });
}
