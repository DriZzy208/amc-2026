import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { existsSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { copyFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { stripTypeScriptTypes } from 'node:module';
import { extname, join, sep } from 'node:path';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { pathToFileURL } from 'node:url';

import { toPickerDate, toWorkDate } from './workDate.ts';
import { completedActions, isActionWork } from './actionProgress.ts';
import { WORK_OPTIONS, workLabel } from './workOptions.ts';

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
  await storage.setItem(`carnet:done:${mentana}`, '["drain-check"]');
  picked.delete(); // Simulate eviction of the picker's cached file.

  api = await reopenCarnet();
  assert.equal(await api.getHome(), mentana);
  assert.deepEqual(await api.listWorks(mentana), [first, second]);
  assert.equal(first.note, roof.note);
  assert.equal(readFileSync(new URL(first.photoUri), 'utf8'), 'roof photo');
  assert.deepEqual(await api.getDoneActions(mentana), []);
  assert.equal(await api.hasLegacyDoneActions(mentana), true);

  await api.setHome(mentana);
  await assert.rejects(api.setHome(christopheColomb), /maison a changé/);
  assert.deepEqual(await api.listWorks(mentana), [first, second]);
  await storage.setItem(`carnet:done:${christopheColomb}`, '["barrier"]');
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
  assert.deepEqual(await api.getDoneActions(christopheColomb), []);
  assert.equal(existsSync(new URL(first.photoUri)), false);
  await assert.rejects(api.addWork(other), /maison a changé/);
});

test('keeps concurrent work edits in order', async () => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const [first, second] = await Promise.all([api.addWork(other), api.addWork(roof)]);
  assert.deepEqual(await api.listWorks(), [second, first]);
  const [, third] = await Promise.all([api.deleteWork(first.id), api.addWork(other)]);
  assert.deepEqual(await api.listWorks(), [second, third]);

  assert.deepEqual(await api.getDoneActions(mentana), []);
});

test('keeps the original home intact when the replacement cannot be recorded', async (t) => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const saved = await api.addWork(roof);
  await storage.setItem(`carnet:done:${mentana}`, '["barrier"]');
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
  assert.deepEqual(await reopened.getDoneActions(mentana), []);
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
  await storage.setItem(`carnet:done:${mentana}`, '["barrier"]');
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
  assert.deepEqual(await api.getDoneActions(mentana), []);
  await api.deleteWork(existing.id);
  assert.equal(existingPhoto.exists, true);
});

test('derives completion from saved works after reopening, and reopens the gesture only after its last work is deleted', async () => {
  let api = await reopenCarnet();
  await api.setHome(mentana);
  const first = await api.addWork({ ...other, type: 'backflow' });
  const second = await api.addWork({ ...other, type: 'backflow' });
  api = await reopenCarnet();
  assert.deepEqual(await api.getDoneActions(mentana), ['backflow-valve']);
  await api.deleteWork(first.id);
  assert.deepEqual(await api.getDoneActions(mentana), ['backflow-valve']);
  await api.deleteWork(second.id);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  assert.equal(await storage.getItem(`carnet:done:${mentana}`), null);
  assert.equal(api.toggleActionDone, undefined);
});

test('requires explicit diagnosis and drain inspection and rejects mismatched action metadata', async () => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  await api.addWork({ ...other, note: 'Diagnostic de résilience' });
  await api.addWork({ ...other, type: 'drain' });
  await api.addWork(roof);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  await assert.rejects(api.addWork({ ...roof, actionId: 'backflow-valve' }), /ne correspond pas/);
  await assert.rejects(api.addWork({ ...other, actionId: 'toString' }), /ne correspond pas/);
  await api.addWork({ ...other, actionId: 'resilience-diagnosis' });
  await api.addWork({ ...other, type: 'drain', actionId: 'drain-check' });
  await api.addWork({ ...other, type: 'barrier' });
  await api.addWork({ ...other, type: 'sump-pump' });
  const reopened = await reopenCarnet();
  assert.deepEqual(await reopened.getDoneActions(mentana), [
    'barrier',
    'sump-pump',
    'drain-check',
    'resilience-diagnosis',
  ]);
});

test('does not complete a gesture when its work cannot be saved', async (t) => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const failure = t.mock.method(storage, 'setItem', async () => {
    throw new Error('Storage full');
  });
  await assert.rejects(api.addWork({ ...other, type: 'backflow' }), /Impossible d’enregistrer/);
  failure.mock.restore();
  assert.deepEqual(await api.getDoneActions(mentana), []);
  await api.addWork({ ...other, type: 'backflow' });
  assert.deepEqual(await api.getDoneActions(mentana), ['backflow-valve']);
});

test('preserves completion when deleting a work or replacing the home fails before commit', async (t) => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  await api.addWork({ ...other, type: 'backflow' });
  const [saved] = await api.listWorks(mentana);
  const failure = t.mock.method(storage, 'setItem', async () => {
    throw new Error('Write failed');
  });
  await assert.rejects(api.deleteWork(saved.id), /Write failed/);
  await assert.rejects(api.setHome(christopheColomb, mentana), /Write failed/);
  failure.mock.restore();
  const reopened = await reopenCarnet();
  assert.equal(await reopened.getHome(), mentana);
  assert.deepEqual(await reopened.getDoneActions(mentana), ['backflow-valve']);
  await reopened.deleteWork(saved.id);
  assert.deepEqual(await reopened.getDoneActions(mentana), []);
});

test('does not expose or mutate another home’s completion and discards old progress on replacement', async () => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const saved = await api.addWork({ ...other, type: 'backflow' });
  const neighbor = { ...saved, id: 'neighbor', key: christopheColomb, type: 'barrier' };
  await storage.setItem('carnet:works', JSON.stringify([saved, neighbor]));
  assert.deepEqual(await api.getDoneActions(christopheColomb), []);
  await assert.rejects(api.addWork({ ...other, key: christopheColomb }), /maison a changé/);
  await assert.rejects(api.deleteWork(neighbor.id), /n’appartient pas/);
  await api.setHome(christopheColomb, mentana);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  assert.deepEqual(await api.getDoneActions(christopheColomb), ['barrier']);
  await api.setHome(mentana, christopheColomb);
  assert.deepEqual(await api.getDoneActions(mentana), []);
});

test('filters progress by address and never matches a generic work by its note', () => {
  assert.deepEqual(
    completedActions(mentana, [
      { ...other, type: 'backflow', key: christopheColomb },
      { ...other, note: 'Inspection du drain et diagnostic' },
      { ...other, type: 'drain' },
    ]),
    [],
  );
});

test('quick completion creates one dated work per gesture and persists after reopening', async () => {
  let api = await reopenCarnet();
  await api.setHome(mentana);
  const actions = ['backflow-valve', 'barrier', 'sump-pump', 'drain-check', 'resilience-diagnosis'];
  const today = toWorkDate(new Date());
  for (const actionId of actions) {
    await Promise.all([
      api.setActionCompleted(mentana, actionId, true),
      api.setActionCompleted(mentana, actionId, true),
    ]);
  }
  api = await reopenCarnet();
  const works = await api.listWorks(mentana);
  assert.equal(works.length, 5);
  assert.ok(works.every((work) => work.date === today && isActionWork(work.actionId, work.type)));
  assert.deepEqual(await api.getDoneActions(mentana), actions);
  await Promise.all([
    api.setActionCompleted(mentana, 'drain-check', false),
    api.setActionCompleted(mentana, 'drain-check', true),
  ]);
  assert.equal((await api.listWorks()).length, 5);
  assert.deepEqual(await api.getDoneActions(mentana), actions);
});

test('unchecking removes all matching works and owned photos but preserves unrelated entries', async () => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  const picked = new LocalFile(paths.document, 'valve.jpg');
  writeFileSync(new URL(picked.uri), 'photo');
  const manual = await api.addWork({ ...other, type: 'backflow', photoUri: picked.uri });
  await api.addWork({ ...other, type: 'backflow' });
  const unrelated = await api.addWork(roof);
  const neighbor = { ...manual, id: 'neighbor', key: christopheColomb };
  delete neighbor.photoUri;
  await storage.setItem('carnet:works', JSON.stringify([...(await api.listWorks()), neighbor]));
  await api.setActionCompleted(mentana, 'backflow-valve', false);
  await api.setActionCompleted(mentana, 'backflow-valve', false);
  assert.deepEqual(await api.listWorks(), [unrelated, neighbor]);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  assert.equal(existsSync(new URL(manual.photoUri)), false);
  assert.equal(picked.exists, true);
});

test('quick completion rejects other homes and preserves data on failed writes', async (t) => {
  const api = await reopenCarnet();
  await api.setHome(mentana);
  await assert.rejects(
    api.setActionCompleted(christopheColomb, 'barrier', true),
    /maison a changé/,
  );
  await assert.rejects(api.setActionCompleted(mentana, 'toString', true), /Geste inconnu/);
  const failure = t.mock.method(storage, 'setItem', async () => {
    throw new Error('Storage full');
  });
  await assert.rejects(api.setActionCompleted(mentana, 'barrier', true), /Storage full/);
  assert.deepEqual(await api.getDoneActions(mentana), []);
  failure.mock.restore();
  await api.setActionCompleted(mentana, 'barrier', true);
  const saved = await api.listWorks();
  const deletionFailure = t.mock.method(storage, 'setItem', async () => {
    throw new Error('Storage full');
  });
  await assert.rejects(api.setActionCompleted(mentana, 'barrier', false), /Storage full/);
  assert.deepEqual(await api.listWorks(), saved);
  assert.deepEqual(await api.getDoneActions(mentana), ['barrier']);
  deletionFailure.mock.restore();
  await api.setHome(christopheColomb, mentana);
  await assert.rejects(api.setActionCompleted(mentana, 'barrier', false), /maison a changé/);
});

test('form presets use valid action associations and preserve precise labels in the record and history', () => {
  for (const option of WORK_OPTIONS) {
    if (!option.actionId) continue;
    assert.equal(isActionWork(option.actionId, option.type), true);
    assert.equal(
      workLabel({ ...other, type: option.type, actionId: option.actionId }),
      option.label,
    );
    assert.deepEqual(
      completedActions(mentana, [{ ...other, type: option.type, actionId: option.actionId }]),
      [option.actionId],
    );
  }
  assert.equal(workLabel(other), 'Autre');
  assert.equal(workLabel({ ...other, type: 'drain' }), 'Drain français');
});

test('keeps a completed valve in the personal checklist while the public plan adapts and permits remain distinct', async () => {
  // Stub only brand availability. Run the actual rule engine without loading React Native modules.
  const source = readFileSync(new URL('../batiment/actionPlan.ts', import.meta.url), 'utf8')
    .replace(
      "import { isProgramAvailable } from '@/shared/data';",
      'const isProgramAvailable = () => true;',
    )
    .replace("import { rainLevel } from './riskSummary';", 'const rainLevel = (rain) => rain;')
    .replace("import { t } from '@/shared/i18n';", 'const t = (fr) => fr;');
  const code = stripTypeScriptTypes(source);
  const { buildActionPlan, buildActionChecklist } = await import(
    `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`
  );
  const input = {
    risk: { rain: 4, flood: 2, basin: true },
    building: { yearBuilt: 1900 },
    permits: [],
    works: [],
  };
  const before = buildActionChecklist(input);
  const works = [{ ...other, type: 'backflow' }];
  assert.equal(before.length, 5);
  assert.equal(
    buildActionPlan({ ...input, works }).some((action) => action.id === 'backflow-valve'),
    false,
  );
  const after = buildActionChecklist({ ...input, works });
  assert.deepEqual(after, before);
  assert.equal(
    after.filter((action) => completedActions(mentana, works).includes(action.id)).length,
    1,
  );
  const permitInput = { ...input, permits: [{ category: 'backflow' }] };
  assert.equal(
    buildActionChecklist(permitInput).some((action) => action.id === 'backflow-valve'),
    false,
  );
  assert.deepEqual(completedActions(mentana, []), []);
  assert.deepEqual(
    buildActionChecklist({
      ...input,
      risk: { rain: 0, flood: 0, basin: false },
      building: { yearBuilt: 2000 },
    }),
    [],
  );
});
