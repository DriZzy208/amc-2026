import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { copyFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, sep } from 'node:path';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { pathToFileURL } from 'node:url';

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

test('validates the work date and timestamps the addition separately', async () => {
  const api = await reopenCarnet();
  for (const date of ['2026-02-31', '2025-02-29', '2026-13-01', '2026-1-15', '']) {
    await assert.rejects(api.addWork({ ...roof, date }), /Date des travaux invalide/);
  }
  assert.deepEqual(await api.listWorks(mentana), []);
  const before = Date.now();
  const saved = await api.addWork({ ...roof, date: '2024-02-29' });
  assert.equal(saved.date, '2024-02-29');
  assert.ok(Date.parse(saved.createdAt) >= before && Date.parse(saved.createdAt) <= Date.now());
});

test('retains the home, dated works, photo and checked actions across a restart and a home change', async () => {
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

  await api.setHome(christopheColomb);
  api = await reopenCarnet();
  assert.equal(await api.getHome(), christopheColomb);
  assert.deepEqual(await api.listWorks(christopheColomb), []);
  assert.deepEqual(await api.getDoneActions(christopheColomb), []);
  const neighbor = await api.addWork({ ...other, key: christopheColomb });
  await api.toggleActionDone(christopheColomb, 'drain-check');

  await api.setHome(mentana);
  assert.deepEqual(await api.listWorks(mentana), [first, second]);
  await api.deleteWork(second.id);
  await api.toggleActionDone(mentana, 'drain-check');

  api = await reopenCarnet();
  assert.equal(await api.getHome(), mentana);
  assert.deepEqual(await api.listWorks(), [first, neighbor]);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  assert.deepEqual(await api.getDoneActions(christopheColomb), ['drain-check']);
  assert.equal(readFileSync(new URL(first.photoUri), 'utf8'), 'roof photo');
  await api.deleteWork(first.id);
  assert.equal(existsSync(new URL(first.photoUri)), false);
});

test('keeps concurrent edits in order, including two taps on the same action', async () => {
  const api = await reopenCarnet();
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

test('rolls back a failed save and accepts the next edit', async (t) => {
  const api = await reopenCarnet();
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
  assert.deepEqual(await readdir(directory), ['picker.jpg']);
  assert.deepEqual(await api.listWorks(), []);

  const saved = await api.addWork({ ...roof, photoUri: picked.uri });
  assert.deepEqual(await api.listWorks(), [saved]);
  await api.deleteWork(saved.id);
  assert.equal(picked.exists, true);
});

test('preserves the work and its photo when deletion fails, then allows a retry', async (t) => {
  const api = await reopenCarnet();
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
