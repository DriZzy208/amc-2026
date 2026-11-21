import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';

import type { ActionId, AddressKey, Work } from '@/shared/domain';

// The owner's record lives on the phone only (no account). This is the only file that touches AsyncStorage.
const STORAGE = {
  home: 'carnet:home',
  works: 'carnet:works',
  replacement: 'carnet:replacement',
  doneActions: (key: AddressKey) => `carnet:done:${key}`,
} as const;

// AsyncStorage has no atomic read-modify-write. Keep rapid edits in the order they were made.
let pendingWrite: Promise<unknown> = Promise.resolve();

type Replacement = {
  previous: AddressKey;
  key: AddressKey;
  photos: Pick<Work, 'id' | 'photoUri'>[];
};

// Readers also wait for recovery, so no screen sees a half-replaced record.
function accessCarnet<T>(operation: () => Promise<T>): Promise<T> {
  const result = pendingWrite.then(async () => {
    const pending = await readJson<Replacement | null>(STORAGE.replacement, null);
    if (pending) await finishReplacement(pending);
    return operation();
  });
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

function ownedPhoto(work: Pick<Work, 'id' | 'photoUri'>): File | undefined {
  if (!work.photoUri?.startsWith('file://')) return;
  const file = new File(work.photoUri);
  if (file.uri === photoDestination(work.id, file).uri) return file;
}

// Every step can run again after an interruption. Delete only carnet-owned copies after commit.
async function finishReplacement({ previous, key, photos }: Replacement) {
  const works = await readJson<Work[]>(STORAGE.works, []);
  const retained = works.filter((work) => work.key !== previous);
  if (retained.length !== works.length) await writeJson(STORAGE.works, retained);
  await AsyncStorage.removeItem(STORAGE.doneActions(previous));
  await AsyncStorage.setItem(STORAGE.home, key);
  for (const work of photos) {
    const file = ownedPhoto(work);
    if (file?.exists && !retained.some((entry) => entry.photoUri === file.uri)) file.delete();
  }
  await AsyncStorage.removeItem(STORAGE.replacement);
}

export function getHome(): Promise<AddressKey | null> {
  return accessCarnet(() => AsyncStorage.getItem(STORAGE.home));
}

export function setHome(key: AddressKey, previous: AddressKey | null = null): Promise<void> {
  return accessCarnet(async () => {
    const current = await AsyncStorage.getItem(STORAGE.home);
    if (current === key) return;
    if (current !== previous) throw new Error('La maison a changé. Recommencez la sélection.');
    if (!previous) return AsyncStorage.setItem(STORAGE.home, key);
    const works = await readJson<Work[]>(STORAGE.works, []);
    const photos = works
      .filter((work) => work.key === previous && work.photoUri)
      .map(({ id, photoUri }) => ({ id, photoUri }));
    const replacement = { previous, key, photos };
    await writeJson(STORAGE.replacement, replacement);
    await finishReplacement(replacement);
  });
}

/** All declared works, newest first. Filtered by address when `key` is given. */
export async function listWorks(key?: AddressKey): Promise<Work[]> {
  const works = await accessCarnet(() => readJson<Work[]>(STORAGE.works, []));
  return works
    .filter((w) => key === undefined || w.key === key)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function addWork(input: Omit<Work, 'id' | 'createdAt'>): Promise<Work> {
  return accessCarnet(async () => {
    if (!isWorkDate(input.date)) throw new Error('Date des travaux invalide.');
    if ((await AsyncStorage.getItem(STORAGE.home)) !== input.key)
      throw new Error('La maison a changé. Rouvrez le formulaire depuis votre carnet.');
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
  return accessCarnet(async () => {
    const works = await readJson<Work[]>(STORAGE.works, []);
    const work = works.find((item) => item.id === id);
    if (!work) return;
    await writeJson(
      STORAGE.works,
      works.filter((item) => item.id !== id),
    );
    const photo = ownedPhoto(work);
    if (photo && !works.some((entry) => entry.id !== id && entry.photoUri === photo.uri))
      removePhotoCopy(photo);
  });
}

export async function getDoneActions(key: AddressKey): Promise<ActionId[]> {
  return accessCarnet(() => readJson<ActionId[]>(STORAGE.doneActions(key), []));
}

export function toggleActionDone(key: AddressKey, actionId: ActionId): Promise<ActionId[]> {
  return accessCarnet(async () => {
    const done = await readJson<ActionId[]>(STORAGE.doneActions(key), []);
    const next = done.includes(actionId)
      ? done.filter((id) => id !== actionId)
      : [...done, actionId];
    await writeJson(STORAGE.doneActions(key), next);
    return next;
  });
}
