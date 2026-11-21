import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { copyFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, sep } from 'node:path';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { toPickerDate, toWorkDate } from './workDate.ts';

const mentana = '3767|rue de mentana';
const christopheColomb = '10245|avenue christophe-colomb';
const roof = { key: mentana, type: 'roof', date: '2026-10-15', note: 'Membrane remplacée' };
const other = { key: mentana, type: 'other', date: '2026-09-01' };

// Stand in for the two Expo Go native modules. Each test gets its own on-disk store.
let directory;
const storage = {
  async getItem(key) {
    const path = join(directory, encodeURIComponent(key));
    return existsSync(path) ? readFileSync(path, 'utf8') : null;
  },
  async setItem(key, value) {
    writeFileSync(join(directory, encodeURIComponent(key)), value);
  },
  async removeItem(key) {
    rmSync(join(directory, encodeURIComponent(key)), { force: true });
  },
};
const paths = {
  get document() {
    return pathToFileURL(directory + sep).href;
  },
};
class LocalFile {
  constructor(uri, name) {
    this.uri = name ? new URL(name, uri).href : uri;
  }
  get extension() {
    return extname(new URL(this.uri).pathname);
  }
  get exists() {
    return existsSync(new URL(this.uri));
  }
  copy(destination) {
    return copyFile(new URL(this.uri), new URL(destination.uri));
  }
  delete() {
    unlinkSync(new URL(this.uri));
  }
}

mock.module('@react-native-async-storage/async-storage', { defaultExport: storage });
mock.module('expo-file-system', { namedExports: { File: LocalFile, Paths: paths } });

let launch = 0;
function reopenCarnet() {
  return import(`./api.ts?launch=${++launch}`);
}
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'carnet-test-'));
});
afterEach(() => rmSync(directory, { recursive: true, force: true }));

test('picker dates keep their local day on leap day and at daylight saving transitions', (t) => {
  const originalZone = process.env.TZ;
  t.after(() => {
    if (originalZone === undefined) delete process.env.TZ;
    else process.env.TZ = originalZone;
  });
  for (const zone of ['America/Toronto', 'Pacific/Auckland']) {
    process.env.TZ = zone;
    for (const day of ['2024-02-29', '2026-03-08', '2026-11-01']) {
      const selected = toPickerDate(day);
      assert.equal(selected.getHours(), 12);
      assert.equal(toWorkDate(selected), day);
      assert.equal(toWorkDate(new Date(`${day}T00:01:00`)), day);
      assert.equal(toWorkDate(new Date(`${day}T23:59:00`)), day);
    }
  }
});

test('validates the work date and timestamps the addition separately', async () => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  for (const date of ['2026-02-31', '2025-02-29', '2026-13-01', '2026-1-15', '']) {
    await assert.rejects(api.addWork({ ...roof, date }), /Date des travaux invalide/);
  }
  assert.deepEqual(await api.listWorks(mentana), []);
  const before = Date.now();
  const saved = await api.addWork({ ...roof, date: '2024-02-29' });
  assert.equal(saved.date, '2024-02-29');
  assert.ok(Date.parse(saved.createdAt) >= before && Date.parse(saved.createdAt) <= Date.now());
});

test('preserves a home until confirmed and removes only its data after replacement', async () => {
  let api = await reopenCarnet();
  assert.equal(await api.getHome(), null);
  assert.deepEqual(await api.listWorks(), []);
  assert.deepEqual(await api.getDoneActions(mentana), []);

  const picked = new LocalFile(paths.document, 'picker.jpg');
  writeFileSync(new URL(picked.uri), 'roof photo');
  await api.setHome(mentana);
  const first = await api.addWork({ ...roof, photoUri: picked.uri });
  const second = await api.addWork(other);
  await api.toggleActionDone(mentana, 'drain-check');
  picked.delete(); // Simulate eviction of the picker's cached file.

  api = await reopenCarnet();
  assert.equal(await api.getHome(), mentana);
  assert.deepEqual(await api.listWorks(mentana), [first, second]);
  assert.equal(first.note, roof.note);
  assert.equal(readFileSync(new URL(first.photoUri), 'utf8'), 'roof photo');
  assert.deepEqual(await api.getDoneActions(mentana), ['drain-check']);

  await api.setHome(mentana);
  await assert.rejects(api.setHome(christopheColomb), /maison a changé/);
  assert.deepEqual(await api.listWorks(mentana), [first, second]);
  await api.toggleActionDone(christopheColomb, 'barrier');
  const neighbor = {
    ...other,
    id: 'existing-neighbor',
    createdAt: first.createdAt,
    key: christopheColomb,
  };
  await storage.setItem('carnet:works', JSON.stringify([first, second, neighbor]));
  await api.setHome(christopheColomb, mentana);
  api = await reopenCarnet();
  assert.equal(await api.getHome(), christopheColomb);
  assert.deepEqual(await api.listWorks(), [neighbor]);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  assert.deepEqual(await api.getDoneActions(christopheColomb), ['barrier']);
  assert.equal(existsSync(new URL(first.photoUri)), false);
  await assert.rejects(api.addWork(other), /maison a changé/);
});

test('keeps concurrent edits in order, including two taps on the same action', async () => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const [first, second] = await Promise.all([api.addWork(other), api.addWork(roof)]);
  assert.deepEqual(await api.listWorks(), [second, first]);
  const [, third] = await Promise.all([api.deleteWork(first.id), api.addWork(other)]);
  assert.deepEqual(await api.listWorks(), [second, third]);

  await Promise.all([
    api.toggleActionDone(mentana, 'drain-check'),
    api.toggleActionDone(mentana, 'barrier'),
    api.toggleActionDone(mentana, 'drain-check'),
  ]);
  assert.deepEqual(await api.getDoneActions(mentana), ['barrier']);
});

test('keeps the original home intact when the replacement cannot be recorded', async (t) => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const saved = await api.addWork(roof);
  await api.toggleActionDone(mentana, 'barrier');
  t.mock.method(
    storage,
    'setItem',
    async () => {
      throw new Error('Storage full');
    },
    { times: 1 },
  );
  await assert.rejects(api.setHome(christopheColomb, mentana), /Storage full/);
  const reopened = await reopenCarnet();
  assert.equal(await reopened.getHome(), mentana);
  assert.deepEqual(await reopened.listWorks(mentana), [saved]);
  assert.deepEqual(await reopened.getDoneActions(mentana), ['barrier']);
});

test('rolls back a failed save and accepts the next edit', async (t) => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const picked = new LocalFile(paths.document, 'picker.jpg');
  writeFileSync(new URL(picked.uri), 'original');
  t.mock.method(
    storage,
    'setItem',
    async () => {
      throw new Error('Storage full');
    },
    { times: 1 },
  );
  await assert.rejects(api.addWork({ ...roof, photoUri: picked.uri }), /Impossible d’enregistrer/);
  assert.deepEqual(await readdir(directory), [encodeURIComponent('carnet:home'), 'picker.jpg']);
  assert.deepEqual(await api.listWorks(), []);

  const saved = await api.addWork({ ...roof, photoUri: picked.uri });
  assert.deepEqual(await api.listWorks(), [saved]);
  await api.deleteWork(saved.id);
  assert.equal(picked.exists, true);
});

test('preserves the work and its photo when deletion fails, then allows a retry', async (t) => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const picked = new LocalFile(paths.document, 'picker.jpg');
  writeFileSync(new URL(picked.uri), 'roof photo');
  const saved = await api.addWork({ ...roof, photoUri: picked.uri });
  t.mock.method(
    storage,
    'setItem',
    async () => {
      throw new Error('Write failed');
    },
    { times: 1 },
  );
  await assert.rejects(api.deleteWork(saved.id), /Write failed/);
  assert.deepEqual(await api.listWorks(mentana), [saved]);
  assert.equal(readFileSync(new URL(saved.photoUri), 'utf8'), 'roof photo');
  await api.deleteWork(saved.id);
  assert.deepEqual(await api.listWorks(mentana), []);
  assert.equal(existsSync(new URL(saved.photoUri)), false);
});

test('recovers an interrupted replacement before serving the next read and preserves the original photo', async (t) => {
  let api = await reopenCarnet();
  await api.setHome(mentana);
  const picked = new LocalFile(paths.document, 'original.jpg');
  writeFileSync(new URL(picked.uri), 'original');
  const saved = await api.addWork({ ...roof, photoUri: picked.uri });
  await api.toggleActionDone(mentana, 'barrier');
  const remove = t.mock.method(storage, 'removeItem', async () => {
    throw new Error('Interrupted');
  });
  await assert.rejects(api.setHome(christopheColomb, mentana), /Interrupted/);
  assert.equal(existsSync(new URL(saved.photoUri)), true);
  remove.mock.restore();
  api = await reopenCarnet();
  assert.deepEqual(await api.listWorks(mentana), []);
  assert.equal(await api.getHome(), christopheColomb);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  assert.equal(await storage.getItem('carnet:replacement'), null);
  assert.equal(existsSync(new URL(saved.photoUri)), false);
  assert.equal(picked.exists, true);
  await assert.rejects(api.setHome('other', mentana), /maison a changé/);
});

test('reads existing carnet keys and leaves legacy photo files alone on deletion', async () => {
  const existingPhoto = new LocalFile(paths.document, 'original.jpg');
  writeFileSync(new URL(existingPhoto.uri), 'original');
  const existing = {
    ...roof,
    id: 'older-entry',
    createdAt: '2026-10-16T12:00:00Z',
    photoUri: existingPhoto.uri,
  };
  await storage.setItem('carnet:home', mentana);
  await storage.setItem('carnet:works', JSON.stringify([existing]));
  await storage.setItem(`carnet:done:${mentana}`, '["drain-check"]');
  const api = await reopenCarnet();
  assert.equal(await api.getHome(), mentana);
  assert.deepEqual(await api.listWorks(mentana), [existing]);
  assert.deepEqual(await api.getDoneActions(mentana), ['drain-check']);
  await api.deleteWork(existing.id);
  assert.equal(existingPhoto.exists, true);
});
