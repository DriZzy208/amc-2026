import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';

import type { ActionId, AddressKey, Work } from '@/shared/domain';

// Relative path with extension: Node runs this file in api.test.mjs, without the @/ alias.
import { t } from '../../shared/i18n/t.ts';

import { actionWorkType, completedActions, isActionWork } from './actionProgress.ts';
import type { CarnetWork, NewWork } from './types';
import { toWorkDate } from './workDate.ts';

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
    if (current !== previous)
      throw new Error(
        t(
          'La maison a changé. Recommencez la sélection.',
          'The home changed. Start the selection again.',
        ),
      );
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

/** Forgets the home and everything added to it (works, photos, completed actions). */
export function removeHome(previous: AddressKey): Promise<void> {
  return accessCarnet(async () => {
    if ((await AsyncStorage.getItem(STORAGE.home)) !== previous)
      throw new Error(
        t('La maison a changé. Rouvrez votre carnet.', 'The home changed. Reopen your home log.'),
      );
    const works = await readJson<Work[]>(STORAGE.works, []);
    const removed = works.filter((work) => work.key === previous);
    const retained = works.filter((work) => work.key !== previous);
    if (removed.length > 0) await writeJson(STORAGE.works, retained);
    await AsyncStorage.removeItem(STORAGE.doneActions(previous));
    await AsyncStorage.removeItem(STORAGE.home);
    for (const work of removed) {
      const file = ownedPhoto(work);
      if (file) removePhotoCopy(file);
    }
  });
}

/** All declared works, newest first. Filtered by address when `key` is given. */
export async function listWorks(key?: AddressKey): Promise<CarnetWork[]> {
  const works = await accessCarnet(() => readJson<CarnetWork[]>(STORAGE.works, []));
  return works
    .filter((w) => key === undefined || w.key === key)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function addWork(input: NewWork): Promise<CarnetWork> {
  return accessCarnet(async () => {
    if (!isWorkDate(input.date))
      throw new Error(t('Date des travaux invalide.', 'Invalid work date.'));
    if (input.actionId !== undefined && !isActionWork(input.actionId, input.type))
      throw new Error(
        t(
          'Ce type de travaux ne correspond pas au geste choisi.',
          'This type of work does not match the chosen step.',
        ),
      );
    if ((await AsyncStorage.getItem(STORAGE.home)) !== input.key)
      throw new Error(
        t('La maison a changé. Rouvrez votre carnet.', 'The home changed. Reopen your home log.'),
      );
    const works = await readJson<Work[]>(STORAGE.works, []);
    const work: CarnetWork = { ...input, id: newId(), createdAt: new Date().toISOString() };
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
      throw new Error(
        t(
          'Impossible d’enregistrer ce travail sur l’appareil.',
          'Could not save this work on the device.',
        ),
        {
          cause: error,
        },
      );
    }
  });
}

export function deleteWork(id: string): Promise<void> {
  return accessCarnet(async () => {
    const works = await readJson<Work[]>(STORAGE.works, []);
    const work = works.find((item) => item.id === id);
    if (!work) return;
    if ((await AsyncStorage.getItem(STORAGE.home)) !== work.key)
      throw new Error(
        t(
          'Ce travail n’appartient pas à votre maison actuelle.',
          'This work does not belong to your current home.',
        ),
      );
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
  return accessCarnet(async () => {
    if ((await AsyncStorage.getItem(STORAGE.home)) !== key) return [];
    return completedActions(key, await readJson<CarnetWork[]>(STORAGE.works, []));
  });
}

/** Set the desired state through works, in one serialized storage write. */
export function setActionCompleted(
  key: AddressKey,
  actionId: ActionId,
  completed: boolean,
): Promise<void> {
  return accessCarnet(async () => {
    const type = actionWorkType(actionId);
    if ((await AsyncStorage.getItem(STORAGE.home)) !== key)
      throw new Error(
        t('La maison a changé. Rouvrez votre carnet.', 'The home changed. Reopen your home log.'),
      );
    const works = await readJson<CarnetWork[]>(STORAGE.works, []);
    const matching = works.filter((work) => completedActions(key, [work]).includes(actionId));
    if (completed) {
      if (matching.length) return;
      const now = new Date();
      const work: CarnetWork = {
        id: newId(),
        key,
        type,
        actionId,
        date: toWorkDate(now),
        createdAt: now.toISOString(),
      };
      await writeJson(STORAGE.works, [...works, work]);
    } else {
      if (!matching.length) return;
      const removedIds = new Set(matching.map((work) => work.id));
      const retained = works.filter((work) => !removedIds.has(work.id));
      await writeJson(STORAGE.works, retained);
      for (const work of matching) {
        const photo = ownedPhoto(work);
        if (photo && !retained.some((entry) => entry.photoUri === photo.uri))
          removePhotoCopy(photo);
      }
    }
  });
}

/** Explain why old manual checkmarks no longer count, without changing works or photos. */
export function hasLegacyDoneActions(key: AddressKey): Promise<boolean> {
  return accessCarnet(async () => {
    if ((await AsyncStorage.getItem(STORAGE.home)) !== key) return false;
    return (await readJson<ActionId[]>(STORAGE.doneActions(key), [])).length > 0;
  });
}
