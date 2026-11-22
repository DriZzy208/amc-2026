// Checks every embedded data file against every case the app can build from it: all addresses of the
// island, their score, local context, action plan and subsidies, every sector, every brand.
// Runs the app's own TypeScript (same loader as build_city_sector_levels.cjs), so it tests what the
// phone shows, not a copy of the rules.
//   npm run test:data            exits with 1 when a check fails; warnings never fail
/* global __dirname */
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');

const ROOT = path.resolve(__dirname, '../..');
const SRC = path.join(ROOT, 'src');

// ---------------------------------------------------------------------------------------------------
// Loader: '@/…' aliases, TypeScript on the fly, React Native and Expo stubbed out.

const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  let target = request;
  if (request.startsWith('@/assets/')) target = path.join(ROOT, request.slice(2));
  else if (request.startsWith('@/')) target = path.join(SRC, request.slice(2));
  return resolveFilename.call(this, target, ...rest);
};
require.extensions['.ts'] = (module, file) => {
  const options = { module: 'CommonJS', target: 'ES2022', esModuleInterop: true };
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: options,
  });
  module._compile(outputText, file);
};
require.extensions['.png'] = (module) => {
  module.exports = 0;
};
const load = Module._load;
const stubFn = () => ({});
const stub = new Proxy(stubFn, {
  get: (_, key) => (key === '__esModule' ? true : key === 'default' ? stub : () => ({})),
});
Module._load = function (request, ...rest) {
  if (request === '@/features/batiment') {
    return {
      ...load.call(this, path.join(SRC, 'features/batiment/addressRisk.ts'), ...rest),
      ...load.call(this, path.join(SRC, 'features/batiment/buildingScore.ts'), ...rest),
    };
  }
  // Only mock() is used here (Ville tab): no network, no latency.
  if (request === '@/shared/api') return { mock: async (value) => value };
  if (/^(react$|react-native|@react-native|expo|@expo|@tanstack|phosphor)/.test(request))
    return stub;
  return load.call(this, request, ...rest);
};

/** Fresh copy of the app's modules for one brand: the brand is read once, at load time. */
function loadApp(brandId) {
  if (brandId === undefined) delete process.env.EXPO_PUBLIC_BRAND;
  else process.env.EXPO_PUBLIC_BRAND = brandId;
  for (const file of Object.keys(require.cache)) {
    if (file.startsWith(SRC + path.sep)) delete require.cache[file];
  }
  const app = (file) => require(path.join(SRC, file));
  return {
    data: {
      ...app('shared/data/index.ts'),
      ...app('shared/data/citywideShards.ts'),
      ...app('shared/data/citywideContextShards.ts'),
    },
    domain: app('shared/domain/index.ts'),
    brand: app('shared/brand/index.ts'),
    registry: app('shared/brand/registry.ts'),
    actionPlan: app('features/batiment/actionPlan.ts'),
    addressRisk: app('features/batiment/addressRisk.ts'),
    buildingScore: app('features/batiment/buildingScore.ts'),
    hazards: app('features/batiment/climateHazards.ts'),
    localContext: app('features/batiment/localContext.ts'),
    siteFlags: app('features/batiment/siteFlags.ts'),
    riskSummary: app('features/batiment/riskSummary.ts'),
    scoreRank: app('features/batiment/scoreRank.ts'),
    subsidyDetails: app('features/batiment/subsidyDetails.ts'),
    measures: app('features/ville/measures.ts'),
    sectorStats: app('features/ville/sectorStats.ts'),
    quartiers: app('features/ville/quartiers.ts'),
    villeSector: app('features/ville/sector.ts'),
    villeApi: app('features/ville/api.ts'),
  };
}

// ---------------------------------------------------------------------------------------------------
// Tiny report: each check counts its cases and keeps a few examples of what failed.

const MAX_EXAMPLES = 5;
const report = [];
let current = null;

function section(title) {
  current = { title, checks: new Map() };
  report.push(current);
}

function entry(name, level) {
  let item = current.checks.get(name);
  if (!item) {
    item = { name, level, cases: 0, failures: 0, examples: [] };
    current.checks.set(name, item);
  }
  return item;
}

/** One case of a check; `ok` false records a failure (or a warning for level 'warn'). */
function expect(name, ok, example, level = 'fail') {
  const item = entry(name, level);
  item.cases += 1;
  if (!ok) {
    item.failures += 1;
    if (item.examples.length < MAX_EXAMPLES) item.examples.push(String(example));
  }
}

const isLevel = (value) => Number.isInteger(value) && value >= 0 && value <= 5;
const isNullableLevel = (value) => value === null || isLevel(value);
const isFiniteIn = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
/** Text shown to a person must not leak a broken value. */
const cleanText = (text) =>
  typeof text === 'string' && text.trim() !== '' && !/undefined|NaN|null|\[object/.test(text);

// Island of Montréal, with a margin.
const ISLAND = { minLat: 45.38, maxLat: 45.73, minLng: -74.0, maxLng: -73.45 };

// ---------------------------------------------------------------------------------------------------

const started = Date.now();
const app = loadApp(undefined);
const { data, domain } = app;
const { toAddressKey, bareAddressKey, isLinkedCity, LINKED_CITIES } = domain;

const mainRaw = require(path.join(ROOT, 'assets/data/addresses.json'));
const cityIndex = require(path.join(ROOT, 'assets/data/citywide/index.json'));
const ORIGINAL_BOROUGHS = ['ahuntsic-cartierville', 'plateau-mont-royal', 'saint-leonard'];
const VALID_BOROUGHS = new Set([...ORIGINAL_BOROUGHS, ...Object.keys(data.CITYWIDE_SHARDS)]);
// The borough names moved to shared/domain in the code review branch: accept both places.
const BOROUGH_NAMES = domain.BOROUGH_NAMES ?? app.villeSector.BOROUGH_NAMES ?? {};

// ===================================================================================================
section('1. Adresses (addresses.json + 30 fichiers citywide)');

data.applyCivicRanges();
const mainAddresses = data.ADDRESSES;
expect(
  'addresses.json n’est pas vide (sinon l’app revient aux 4 adresses de démo)',
  mainRaw.length > 0,
  'vide',
);
const cityAddresses = data.loadAllCityAddresses();
const allAddresses = [...mainAddresses, ...cityAddresses];

const seen = new Map();
for (const a of allAddresses) {
  const where = `${a.key} (${a.borough})`;
  expect(
    'clé, numéro et rue présents',
    cleanText(a.key) && cleanText(a.civic) && typeof a.street === 'string',
    where,
  );
  // Known: one row of the City's file has no street (12600, RDP-PAT). The sheet opens, so a warning.
  expect(
    'nom de rue non vide',
    typeof a.street === 'string' && a.street.trim() !== '',
    `${where} rue="${a.street}" ${a.lat},${a.lng}`,
    'warn',
  );
  expect('arrondissement ou ville liée connu', VALID_BOROUGHS.has(a.borough), where);
  expect('arrondissement avec un nom affichable', Boolean(BOROUGH_NAMES[a.borough]), where);
  const bare = toAddressKey(a.civic, a.street);
  const keyOk = a.key === bare || a.key === `${bare}|${a.borough}`;
  expect(
    'clé = toAddressKey(numéro, rue) (+ |arrondissement si ambiguë)',
    keyOk,
    `${a.key} ≠ ${bare}`,
  );
  expect(
    'coordonnées dans l’île de Montréal',
    isFiniteIn(a.lat, ISLAND.minLat, ISLAND.maxLat) &&
      isFiniteIn(a.lng, ISLAND.minLng, ISLAND.maxLng),
    `${where} ${a.lat},${a.lng}`,
  );
  const r = a.risk ?? {};
  expect(
    'pluie et crue entre 0 et 5',
    isLevel(r.rain) && isLevel(r.flood),
    `${where} ${JSON.stringify(r)}`,
  );
  expect('cuvette booléenne', typeof r.basin === 'boolean', `${where} ${JSON.stringify(r)}`);
  expect(
    'chaleur absente ou entre 0 et 5',
    r.heat === undefined || isLevel(r.heat),
    `${where} ${JSON.stringify(r)}`,
  );
  if (a.civicEnd !== undefined) {
    expect(
      'fin de plage ≥ début',
      Number(a.civicEnd) >= Number(a.civic),
      `${where} ${a.civic}-${a.civicEnd}`,
    );
  }
  const previous = seen.get(a.key);
  expect(
    'aucune clé en double sur toute l’île',
    previous === undefined,
    `${a.key}: ${previous} et ${a.borough}`,
  );
  seen.set(a.key, a.borough);
}

// Every key the search can return must open its sheet (loadAddress), and give back the same address.
let resolved = 0;
for (const a of allAddresses) {
  const found = data.findAddress(a.key);
  expect('chaque clé ouvre sa fiche (findAddress)', found === a, a.key);
  if (found === a) resolved += 1;
}
expect(
  'baseRanges.json a une plage par adresse',
  require(path.join(ROOT, 'assets/data/citywide/baseRanges.json')).count === mainRaw.length,
  'compte différent',
);

// ===================================================================================================
section('2. Données générées alignées sur les adresses');

const hazardsFile = require(path.join(ROOT, 'assets/data/hazards.json'));
const contextFile = require(path.join(ROOT, 'assets/data/localContext.json'));
const sitesFile = require(path.join(ROOT, 'assets/data/siteFlags.json'));
// A mismatch is silent in the app: every sheet would say "non évalué".
for (const [name, file] of [
  ['hazards.json', hazardsFile],
  ['localContext.json', contextFile],
  ['siteFlags.json', sitesFile],
]) {
  expect(
    `${name} construit à partir de l’addresses.json actuel (count + hash)`,
    app.hazards.matchesAddresses(file),
    `${name}: count ${file.count}`,
  );
}
const n = mainRaw.length;
expect(
  'hazards.json : une lettre par adresse',
  hazardsFile.storm.length === n && hazardsFile.drought.length === n,
  `${hazardsFile.storm.length}/${n}`,
);
expect(
  'localContext.json : longueurs cohérentes',
  contextFile.heat.length === n &&
    contextFile.canopy.length === 2 * n &&
    contextFile.quartierIndex.length === n,
  'longueurs',
);
const mainKeys = new Set(mainAddresses.map((a) => a.key));
for (const list of ['quarryInside', 'quarryNear', 'contaminated']) {
  for (const key of sitesFile[list])
    expect('siteFlags.json : clés connues', mainKeys.has(key), `${list}: ${key}`);
}

for (const { id } of cityIndex.boroughs) {
  const shard = data.CITYWIDE_SHARDS[id]();
  const rows = shard.rows.split(';').length;
  const context = data.CITYWIDE_CONTEXT[id]();
  const okLengths =
    context.storm.length === rows &&
    context.drought.length === rows &&
    context.heat.length === rows &&
    context.canopy.length === 2 * rows &&
    context.quartierIndex.length === rows &&
    context.sites.length === rows;
  expect(
    'fichier context/ d’un arrondissement : une valeur par adresse',
    okLengths,
    `${id}: ${rows} adresses`,
  );
  expect(
    'chaque arrondissement citywide a son fichier context',
    Boolean(data.CITYWIDE_CONTEXT[id]),
    id,
  );
  for (let i = 0; i < rows; i += 1) {
    const q = context.quartierIndex.charCodeAt(i) - 97;
    if (!(q >= 0 && q < context.quartiers.length)) {
      expect(
        'index de quartier valide (context/)',
        false,
        `${id} ligne ${i}: « ${context.quartierIndex[i]} »`,
        'warn',
      );
    }
  }
}
const emptyStreets = cityIndex.streets.filter(([street]) => !String(street).trim());
for (const [street, ...boroughs] of emptyStreets) {
  expect(
    'index.json : pas de nom de rue vide',
    false,
    `« ${street} » dans ${boroughs.map((b) => cityIndex.boroughs[b].id).join(', ')}`,
    'warn',
  );
}

// ===================================================================================================
section('3. Score /100, niveaux et contexte de chaque adresse');

const LEADS = [null, 'clear', 'lead', 'inconclusive', 'untested'];
let noScore = 0;
const scoreLevels = [0, 0, 0, 0, 0, 0];
const missing = { storm: 0, drought: 0, heat: 0, quartier: 0, canopy: 0, quarry: 0 };
for (const a of allAddresses) {
  const levels = app.addressRisk.addressLevels(a);
  const where = `${a.key} (${a.borough})`;
  expect(
    'niveaux eau/chaleur/orage/sécheresse entre 0 et 5 ou inconnus',
    Object.values(levels).every(isNullableLevel),
    `${where} ${JSON.stringify(levels)}`,
  );
  expect(
    'pas de score sans case de grille (pluie 0) et un score sinon',
    (levels.flood === null) === (a.risk.rain === 0),
    where,
  );
  for (const k of ['storm', 'drought', 'heat']) if (levels[k] === null) missing[k] += 1;

  for (const lead of LEADS) {
    const score = app.buildingScore.computeBuildingScore({ ...levels, lead });
    if (score === null) continue;
    const ok =
      isFiniteIn(score.low, 0, 100) &&
      isFiniteIn(score.high, 0, 100) &&
      score.low <= score.high &&
      isFiniteIn(score.coverage, 0, 100) &&
      score.criteria.length === 5 &&
      score.criteria.every((c) => c.points === null || isFiniteIn(c.points, 0, c.weight));
    expect(
      'score : 0 ≤ bas ≤ haut ≤ 100, couverture 0-100, 5 critères',
      ok,
      `${where} lead=${lead} ${JSON.stringify(score)}`,
    );
    const level = app.buildingScore.scoreLevel(score.low);
    expect('niveau du score entre 1 et 5', level >= 1 && level <= 5, `${where} ${score.low}`);
  }
  const score = app.buildingScore.computeBuildingScore({ ...levels, lead: null });
  if (score === null) noScore += 1;
  else {
    scoreLevels[app.buildingScore.scoreLevel(score.low)] += 1;
    const share = app.scoreRank.lessExposedShare(score);
    expect(
      'rang « moins exposées que » entre 0 et 100 %',
      isFiniteIn(share, 0, 100),
      `${where} ${share}`,
    );
  }

  const context = app.localContext.localContext(a.key);
  expect(
    'îlot de chaleur 1-5 ou inconnu',
    context.heatClass === null || (isLevel(context.heatClass) && context.heatClass >= 1),
    `${where} ${context.heatClass}`,
  );
  expect(
    'canopée entre 0 et 100 % ou inconnue',
    context.canopyPercent === null || isFiniteIn(context.canopyPercent, 0, 100),
    `${where} ${context.canopyPercent}`,
  );
  if (context.quartier === null) missing.quartier += 1;
  if (context.canopyPercent === null) missing.canopy += 1;
  for (const stat of [context.burglary, context.collision]) {
    if (stat)
      expect(
        'stats de quartier : taux ≥ 0, années valides',
        Number.isFinite(stat.rate) &&
          stat.rate >= 0 &&
          ['higher', 'similar', 'lower'].includes(stat.level) &&
          stat.years[0] <= stat.years[1],
        `${where} ${JSON.stringify(stat)}`,
      );
  }
  const sites = app.siteFlags.siteFlags(a.key);
  expect(
    'carrière et terrain contaminé valides',
    [null, 'inside', 'near', 'none'].includes(sites.quarry) &&
      [null, true, false].includes(sites.contaminated),
    `${where} ${JSON.stringify(sites)}`,
  );
  if (sites.quarry === null) missing.quarry += 1;
  if (isLinkedCity(a.borough))
    expect(
      'ville liée : carrière « non évaluée », jamais « aucune »',
      sites.quarry === null,
      where,
      'warn',
    );

  const sentences = app.riskSummary.explainRisk(a.risk);
  expect(
    'au moins une phrase qui explique le risque',
    sentences.length > 0 && sentences.every(cleanText),
    where,
  );
}

// scoreCounts.json is the ranking of the citywide addresses: it must match their scores today.
const counts = new Map();
for (const a of cityAddresses) {
  const s = app.addressRisk.addressScoreWithoutLead(a);
  if (s !== null) counts.set(s, (counts.get(s) ?? 0) + 1);
}
const fresh = JSON.stringify([...counts].sort((x, y) => x[0] - y[0]));
const stored = JSON.stringify(require(path.join(ROOT, 'assets/data/citywide/scoreCounts.json')));
expect(
  'scoreCounts.json à jour avec les adresses citywide',
  fresh === stored,
  'relancer build_city_sector_levels.cjs',
);

// ===================================================================================================
section('4. Plan d’action et subventions (toutes les combinaisons)');

const { SUBSIDIES } = data;
const { SUBSIDY_DETAILS } = app.subsidyDetails;
const SUBSIDY_IDS = ['renoplex', 'renoclimat-simple', 'renoclimat-accompagne'];
for (const id of SUBSIDY_IDS) {
  const s = SUBSIDIES[id];
  expect(
    'chaque subvention a nom, fournisseur, montant et lien https',
    s &&
      cleanText(s.name) &&
      cleanText(s.maxAmount) &&
      /^https:\/\//.test(s.url) &&
      ['Ville de Montréal', 'Gouvernement du Québec'].includes(s.provider),
    id,
  );
  const d = SUBSIDY_DETAILS[id];
  expect(
    'chaque subvention a ses montants et conditions détaillés',
    d &&
      d.amounts.length > 0 &&
      d.amounts.every((x) => cleanText(x.label) && cleanText(x.amount)) &&
      d.conditions.every(cleanText),
    id,
  );
}

const YEARS = [null, 1850, 1949, 1950, 2024];
const valvePermit = {
  id: 'p',
  date: '2020-01-01',
  type: 'Transformation',
  description: 'Clapet',
  category: 'backflow',
};
const otherPermit = {
  id: 'q',
  date: '2020-01-01',
  type: 'Transformation',
  description: 'Toit',
  category: 'roof',
};
const valveWork = {
  id: 'w',
  key: 'x',
  type: 'backflow',
  date: '2024-01-01',
  createdAt: '2024-01-01',
};
const PERMITS = [[], [otherPermit], [valvePermit]];
const WORKS = [[], [valveWork]];
const MEASURE_OF_ACTION = {
  'backflow-valve': 'backflow',
  'sump-pump': 'pump',
  barrier: 'barrier',
  'resilience-diagnosis': 'diagnosis',
};

function building(yearBuilt) {
  return { key: 'x', yearBuilt, floors: null, units: null, usage: null, matricule: null };
}

/** Checks one plan; returns it. */
function checkPlan(apiPlan, input, where, brandApp) {
  const plan = apiPlan.buildActionPlan(input);
  const checklist = apiPlan.buildActionChecklist(input);
  for (const list of [plan, checklist]) {
    expect(
      '5 gestes au plus, sans doublon',
      list.length <= 5 && new Set(list.map((x) => x.id)).size === list.length,
      where,
    );
    for (const action of list) {
      expect(
        'texte du geste complet (titre, pourquoi, coût)',
        cleanText(action.title) && cleanText(action.why) && cleanText(action.estimatedCost),
        `${where} ${action.id}: ${action.why}`,
      );
      expect(
        'subventions connues et offertes ici',
        action.subsidies.every(
          (id) => SUBSIDIES[id] && brandApp.data.isProgramAvailable(id, input.borough),
        ),
        `${where} ${action.id}: ${action.subsidies}`,
      );
      if (isLinkedCity(input.borough))
        expect(
          'ville liée : pas de programme de la Ville de Montréal',
          !action.subsidies.includes('renoplex'),
          `${where} ${action.id}`,
        );
      expect(
        'chaque geste propose au moins une subvention',
        action.subsidies.length > 0,
        `${input.borough} ${action.id}`,
        'warn',
      );
    }
  }
  const knownValve =
    input.permits.some((p) => p.category === 'backflow') ||
    input.works.some((w) => w.type === 'backflow');
  if (knownValve)
    expect(
      'pas de clapet proposé quand un clapet est connu',
      !plan.some((x) => x.id === 'backflow-valve'),
      where,
    );
  if (input.building.yearBuilt === null)
    expect(
      'année inconnue : pas de drain « construit en null »',
      !plan.some((x) => x.id === 'drain-check'),
      where,
    );
  return plan;
}

// Every distinct risk the data holds, crossed with the building cases (year, permits, works).
const profiles = new Map();
for (const a of allAddresses) {
  const kind = isLinkedCity(a.borough) ? 'linked' : 'montreal';
  const id = `${a.risk.rain}|${a.risk.flood}|${a.risk.basin}|${kind}`;
  if (!profiles.has(id)) profiles.set(id, { risk: a.risk, borough: a.borough, count: 0 });
  profiles.get(id).count += 1;
}
let combos = 0;
for (const { risk, borough } of profiles.values()) {
  for (const yearBuilt of YEARS) {
    for (const permits of PERMITS) {
      for (const works of WORKS) {
        combos += 1;
        checkPlan(
          app.actionPlan,
          { risk, borough, building: building(yearBuilt), permits, works },
          `${JSON.stringify(risk)} ${borough} ${yearBuilt}`,
          app,
        );
      }
    }
  }
}

// Each real address with no permit and no work: the plan must match what the Ville tab counts.
let emptyPlans = 0;
const planSizes = [0, 0, 0, 0, 0, 0];
for (const a of allAddresses) {
  const plan = app.actionPlan.buildActionPlan({
    risk: a.risk,
    borough: a.borough,
    building: building(null),
    permits: [],
    works: [],
  });
  planSizes[plan.length] += 1;
  if (plan.length === 0) emptyPlans += 1;
  const fromPlan = plan
    .map((x) => MEASURE_OF_ACTION[x.id])
    .filter(Boolean)
    .sort();
  const fromVille = [...app.measures.measuresFor(a.risk)].sort();
  expect(
    'plan de la fiche = mesures comptées par l’onglet Ville',
    JSON.stringify(fromPlan) === JSON.stringify(fromVille),
    `${a.key}: fiche ${fromPlan} / Ville ${fromVille}`,
  );
}

// ===================================================================================================
section('5. Secteurs et quartiers (onglet Ville)');

const QUARTIERS = app.quartiers.QUARTIERS;
const sectorsRaw = require(path.join(ROOT, 'assets/data/sectors.json'));
const citySectors = require(path.join(ROOT, 'assets/data/citywide/sectors.json'));
const quartierIds = new Set(QUARTIERS.map((q) => q.id));
expect('quartiers.json : ids uniques', quartierIds.size === QUARTIERS.length, 'doublon');

function checkRing(ring, where) {
  const ok =
    ring.length >= 3 &&
    ring.every(
      (p) =>
        isFiniteIn(p.latitude, ISLAND.minLat, ISLAND.maxLat) &&
        isFiniteIn(p.longitude, ISLAND.minLng, ISLAND.maxLng),
    );
  expect('contour : au moins 3 points dans l’île', ok, `${where} (${ring.length} points)`);
}
for (const q of QUARTIERS) {
  expect(
    'quartier : nom, arrondissement d’origine',
    cleanText(q.name) && ORIGINAL_BOROUGHS.includes(q.borough),
    q.id,
  );
  q.rings.forEach((ring) => checkRing(ring, q.id));
}

function checkSector(s, where) {
  expect(
    'secteur : id, nom, arrondissement connu',
    cleanText(s.id) && cleanText(s.name) && VALID_BOROUGHS.has(s.borough),
    where,
  );
  expect('secteur : risque de pluie entre 0 et 5', isLevel(s.rainRisk), `${where} ${s.rainRisk}`);
  const counts = [s.buildingsAtRisk, s.buildingsProtected, s.pastFloodCalls];
  expect(
    'secteur : compteurs entiers ≥ 0',
    counts.every((c) => Number.isInteger(c) && c >= 0),
    `${where} ${counts}`,
  );
  expect(
    'secteur : protégés ≤ à risque (« sans clapet » jamais négatif)',
    s.buildingsProtected <= s.buildingsAtRisk,
    `${where} ${s.buildingsProtected}/${s.buildingsAtRisk}`,
  );
}

for (const s of sectorsRaw) {
  checkSector(s, s.id);
  expect('sectors.json : chaque secteur a son quartier (même id)', quartierIds.has(s.id), s.id);
  checkRing(s.polygon, s.id);
}
for (const q of QUARTIERS)
  expect(
    'chaque quartier a son secteur',
    sectorsRaw.some((s) => s.id === q.id),
    q.id,
  );

let cityStatAddresses = 0;
for (const s of citySectors) {
  checkSector(s, s.id);
  s.rings.forEach((ring) => checkRing(ring, s.id));
  const st = s.stats;
  const ok =
    Number.isInteger(st.addresses) &&
    st.addresses >= 0 &&
    Object.values(st.levels).every(isLevel) &&
    (st.score === undefined || isFiniteIn(st.score, 0, 100)) &&
    Object.values(st.targets).every((t) => Number.isInteger(t) && t >= 0 && t <= st.addresses) &&
    ['backflow', 'pump', 'barrier', 'diagnosis'].every((m) => st.targets[m] <= st.targets.all);
  expect(
    'stats citywide : niveaux 0-5, score 0-100, cibles ≤ adresses',
    ok,
    `${s.id} ${JSON.stringify(st)}`,
  );
  cityStatAddresses += st.addresses;
}

const allSectorIds = [...sectorsRaw, ...citySectors].map((s) => s.id);
expect(
  'aucun id de secteur en double',
  new Set(allSectorIds).size === allSectorIds.length,
  allSectorIds.filter((id, i) => allSectorIds.indexOf(id) !== i).join(', '),
);

// Computed stats of the 3 original boroughs, as the Ville tab does it.
const stats = app.sectorStats.computeSectorStats();
let placed = 0;
for (const [id, st] of stats) {
  placed += st.addresses;
  const ok =
    Object.values(st.levels).every(isLevel) &&
    (st.score === undefined || isFiniteIn(st.score, 0, 100)) &&
    Object.values(st.targets).every((t) => t <= st.addresses);
  expect(
    'stats calculées : niveaux 0-5, score 0-100, cibles ≤ adresses',
    ok,
    `${id} ${JSON.stringify(st)}`,
  );
}
expect(
  'chaque quartier d’origine reçoit des adresses',
  QUARTIERS.every((q) => stats.has(q.id)),
  QUARTIERS.filter((q) => !stats.has(q.id))
    .map((q) => q.id)
    .join(', '),
);
const outsideMain = mainAddresses.length - placed;
const outsideCity = cityAddresses.length - cityStatAddresses;
const perBorough = new Map();
for (const a of cityAddresses) perBorough.set(a.borough, (perBorough.get(a.borough) ?? 0) + 1);
for (const s of citySectors)
  perBorough.set(s.borough, (perBorough.get(s.borough) ?? 0) - s.stats.addresses);
const orphanBoroughs = [...perBorough]
  .filter(([, left]) => left !== 0)
  .map(([b, left]) => `${b}: ${left}`);
expect(
  'adresses des 3 arrondissements placées dans un quartier',
  outsideMain === 0,
  `${outsideMain} adresses hors de tout quartier`,
  'warn',
);
expect(
  'adresses citywide comptées dans un secteur',
  outsideCity === 0,
  `${outsideCity} adresses hors de tout secteur (${orphanBoroughs.join(', ')})`,
  'warn',
);

// Each listed sector opens, and the map has its outline.
(async () => {
  const listed = await app.villeApi.listSectors();
  const shapes = new Set((await app.villeApi.getSectorShapes()).map((s) => s.id));
  for (const s of listed) {
    let opened = null;
    try {
      opened = await app.villeApi.getSector(s.id);
    } catch {
      opened = null;
    }
    expect('chaque secteur listé s’ouvre (ville/secteur/[id])', opened?.id === s.id, s.id);
    expect('chaque secteur listé a un contour sur la carte', shapes.has(s.id), s.id);
  }

  // =================================================================================================
  section('6. Marques blanches (chaque marque avec les mêmes données)');

  const brandIds = Object.keys(app.registry.BRANDS);
  for (const brandId of brandIds) {
    const brandApp = loadApp(brandId);
    const b = brandApp.brand.brand;
    expect('la marque se charge par EXPO_PUBLIC_BRAND', b.id === brandId, `${brandId} → ${b.id}`);
    expect(
      'programmes de la marque connus',
      b.programs.every((id) => SUBSIDIES[id]),
      `${brandId}: ${b.programs}`,
    );
    expect(
      'textes de marque présents (ville, nom)',
      cleanText(b.cityName) && cleanText(b.appName),
      brandId,
    );
    for (const { risk, borough } of profiles.values()) {
      for (const yearBuilt of [null, 1900, 2024]) {
        checkPlan(
          brandApp.actionPlan,
          { risk, borough, building: building(yearBuilt), permits: [], works: [] },
          `[${brandId}] ${JSON.stringify(risk)} ${borough}`,
          brandApp,
        );
      }
    }
    // Québec-wide programs stay offered whatever the brand.
    for (const id of ['renoclimat-simple', 'renoclimat-accompagne']) {
      expect(
        'programmes du Québec offerts par toutes les marques',
        brandApp.data.isProgramAvailable(id),
        `${brandId}: ${id}`,
      );
    }
  }
  loadApp(undefined);

  // =================================================================================================
  section('7. Adresses de démo (mode démo et secours hors ligne)');

  const byKey = new Map(mainAddresses.map((a) => [a.key, a]));
  for (const demo of data.DEMO_ADDRESSES) {
    const real = byKey.get(demo.key);
    expect('adresse de démo présente dans addresses.json', Boolean(real), demo.key);
    if (real) {
      const same =
        real.risk.rain === demo.risk.rain &&
        real.risk.flood === demo.risk.flood &&
        real.risk.basin === demo.risk.basin;
      expect(
        'risque de démo = risque réel (sinon la fiche change hors ligne)',
        same,
        `${demo.key}: démo ${JSON.stringify(demo.risk)} / réel ${JSON.stringify(real.risk)}`,
      );
      expect(
        'arrondissement de démo = arrondissement réel',
        real.borough === demo.borough,
        demo.key,
      );
    }
  }
  const demoKeys = new Set(data.DEMO_ADDRESSES.map((a) => a.key));
  for (const key of Object.keys(data.DEMO_BUILDINGS))
    expect('bâtiment de démo lié à une adresse de démo', demoKeys.has(key), key);
  for (const [key, permits] of Object.entries(data.DEMO_PERMITS)) {
    expect('permis de démo liés à une adresse de démo', demoKeys.has(key), key);
    for (const p of permits) {
      expect(
        'permis de démo : date ISO et catégorie valides',
        /^\d{4}-\d{2}-\d{2}$/.test(p.date) &&
          !Number.isNaN(Date.parse(p.date)) &&
          ['backflow', 'drain', 'foundation', 'waterproofing', 'roof', 'other'].includes(
            p.category,
          ),
        `${key} ${p.id}`,
      );
    }
  }
  for (const b of Object.values(data.DEMO_BUILDINGS)) {
    expect(
      'bâtiment de démo : année plausible',
      b.yearBuilt === null || (b.yearBuilt >= 1600 && b.yearBuilt <= 2026),
      b.key,
    );
  }
  // Edge cases the demo should cover, so the pitch can show each one.
  const edge = {
    'rain 5 (max)': mainAddresses.some((a) => a.risk.rain === 5),
    'crue 5 (max)': allAddresses.some((a) => a.risk.flood === 5),
    cuvette: allAddresses.some((a) => a.risk.basin),
    'pas de case de grille (pluie 0)': allAddresses.some((a) => a.risk.rain === 0),
    'chaleur inconnue': allAddresses.some((a) => a.risk.heat === undefined),
    'ville liée': cityAddresses.some((a) => isLinkedCity(a.borough)),
    'clé ambiguë (|arrondissement)': cityAddresses.some((a) => a.key !== bareAddressKey(a.key)),
    'plage de numéros': allAddresses.some((a) => a.civicEnd !== undefined),
  };
  // Absent cases are not errors: section 8 builds them by hand.
  for (const [name, present] of Object.entries(edge))
    expect(
      'cas limite présent dans les vraies données',
      present,
      `${name} : absent, testé à la main en 8`,
      'warn',
    );

  // =================================================================================================
  section('8. Cas limites construits à la main');

  const { computeBuildingScore, scoreLevel } = app.buildingScore;
  const { addressLevels } = app.addressRisk;
  const fake = (risk, borough = 'plateau-mont-royal') => ({
    key: '1|rue inventee',
    civic: '1',
    street: 'rue Inventée',
    borough,
    lat: 45.5,
    lng: -73.6,
    risk,
  });

  // No grid cell: no score at all, never a fake 0.
  const noCell = addressLevels(fake({ rain: 0, flood: 0, basin: false }));
  expect(
    'pluie 0 (pas de case) : pas de score',
    noCell.flood === null && computeBuildingScore({ ...noCell, lead: null }) === null,
    JSON.stringify(noCell),
  );
  // Unknown everything but flood: the range covers the unknown weights.
  const unknown = computeBuildingScore({
    flood: 3,
    heat: null,
    storm: null,
    drought: null,
    lead: null,
  });
  expect(
    'critères inconnus : fourchette bas < haut, couverture 60 %',
    unknown.low < unknown.high && unknown.coverage === 60 && unknown.high <= 100,
    JSON.stringify(unknown),
  );
  // Worst case everywhere: exactly 100, level 5.
  const worstRisk = { rain: 5, flood: 5, basin: true, heat: 5 };
  expect(
    'risque max : eau 5/5',
    app.riskSummary.overallRisk(worstRisk) === 5,
    app.riskSummary.overallRisk(worstRisk),
  );
  const worst = computeBuildingScore({ flood: 5, heat: 5, storm: 5, drought: 5, lead: 'lead' });
  expect(
    'risque max partout : score 100, niveau 5',
    worst.low === 100 && worst.high === 100 && scoreLevel(100) === 5,
    JSON.stringify(worst),
  );
  const best = computeBuildingScore({ flood: 1, heat: 1, storm: 1, drought: 1, lead: 'clear' });
  expect(
    'risque min partout : score 0, niveau 1',
    best.low === 0 && best.high === 0 && scoreLevel(0) === 1,
    JSON.stringify(best),
  );
  // Worst case plan: every rule fires, and stays within 5 gestures.
  const worstPlan = app.actionPlan.buildActionPlan({
    risk: worstRisk,
    borough: 'plateau-mont-royal',
    building: building(1900),
    permits: [],
    works: [],
  });
  expect(
    'risque max + bâtiment de 1900 : les 5 gestes',
    worstPlan.length === 5,
    worstPlan.map((x) => x.id).join(', '),
  );
  const linkedPlan = app.actionPlan.buildActionPlan({
    risk: worstRisk,
    borough: 'westmount',
    building: building(1900),
    permits: [],
    works: [],
  });
  expect(
    'même cas en ville liée : aucun RénoPlex',
    linkedPlan.every((x) => !x.subsidies.includes('renoplex')),
    JSON.stringify(linkedPlan.map((x) => x.subsidies)),
  );
  // Low risk and recent: an empty plan, which the sheet shows with its empty state.
  const calm = app.actionPlan.buildActionPlan({
    risk: { rain: 1, flood: 0, basin: false },
    borough: 'saint-leonard',
    building: building(2024),
    permits: [],
    works: [],
  });
  expect(
    'risque faible + bâtiment récent : plan vide',
    calm.length === 0,
    calm.map((x) => x.id).join(', '),
  );
  // Basin only.
  const basin = app.actionPlan.buildActionPlan({
    risk: { rain: 1, flood: 0, basin: true },
    borough: 'saint-leonard',
    building: building(null),
    permits: [],
    works: [],
  });
  expect(
    'cuvette seule : batardeau proposé',
    basin.length === 1 && basin[0].id === 'barrier',
    basin.map((x) => x.id).join(', '),
  );
  // Unknown heat: shown as unknown, not as 0.
  expect(
    'chaleur absente : niveau inconnu',
    addressLevels(fake({ rain: 3, flood: 0, basin: false })).heat === null,
    'heat',
  );
  // Year limits of the drain rule.
  const drain = (year) =>
    app.actionPlan
      .buildActionPlan({
        risk: { rain: 1, flood: 0, basin: false },
        borough: 'saint-leonard',
        building: building(year),
        permits: [],
        works: [],
      })
      .some((x) => x.id === 'drain-check');
  expect(
    'drain : 1949 oui, 1950 non, année inconnue non',
    drain(1949) && !drain(1950) && !drain(null),
    `${drain(1949)} ${drain(1950)} ${drain(null)}`,
  );
  // Score bands exactly on their limits.
  const bands = [
    [0, 1],
    [20, 1],
    [20.01, 2],
    [40, 2],
    [60, 3],
    [80, 4],
    [80.5, 5],
    [100, 5],
  ];
  for (const [value, level] of bands)
    expect(
      'bandes du score : limites 20/40/60/80',
      scoreLevel(value) === level,
      `${value} → ${scoreLevel(value)} (attendu ${level})`,
    );

  // =================================================================================================
  print({
    addresses: allAddresses.length,
    main: mainAddresses.length,
    city: cityAddresses.length,
    resolved,
    noScore,
    scoreLevels,
    missing,
    profiles: profiles.size,
    combos,
    emptyPlans,
    planSizes,
    sectors: allSectorIds.length,
    brands: brandIds,
    linked: Object.keys(LINKED_CITIES).length,
  });
})().catch((error) => {
  console.error(error);
  process.exit(2);
});

function print(summary) {
  let failed = 0;
  let warned = 0;
  let cases = 0;
  for (const { title, checks } of report) {
    console.log(`\n${title}`);
    for (const c of checks.values()) {
      cases += c.cases;
      const mark = c.failures === 0 ? '✓' : c.level === 'warn' ? '!' : '✗';
      if (c.failures > 0 && c.level === 'warn') warned += 1;
      if (c.failures > 0 && c.level !== 'warn') failed += 1;
      const tail = c.failures === 0 ? `${c.cases} cas` : `${c.failures}/${c.cases} en échec`;
      console.log(`  ${mark} ${c.name} (${tail})`);
      for (const example of c.examples) console.log(`      ${example}`);
    }
  }
  const pct = (part) => `${((100 * part) / summary.addresses).toFixed(2)} %`;
  console.log('\nRésumé');
  console.log(
    `  ${summary.addresses} adresses (${summary.main} + ${summary.city} citywide), ${summary.resolved} ouvrent leur fiche`,
  );
  console.log(
    `  sans score (pas de case de grille) : ${summary.noScore} (${pct(summary.noScore)})`,
  );
  console.log(`  niveaux du score 1→5 : ${summary.scoreLevels.slice(1).join(' / ')}`);
  console.log(
    `  inconnus : orage ${summary.missing.storm}, sécheresse ${summary.missing.drought}, chaleur ${summary.missing.heat}, quartier ${summary.missing.quartier}, canopée ${summary.missing.canopy}, carrière ${summary.missing.quarry}`,
  );
  console.log(
    `  plan d’action : ${summary.profiles} profils de risque × 5 années × 3 permis × 2 travaux = ${summary.combos} combinaisons`,
  );
  console.log(
    `  plans vides (aucun geste, bâtiment récent) : ${summary.emptyPlans} (${pct(summary.emptyPlans)}) ; tailles 0→5 : ${summary.planSizes.join(' / ')}`,
  );
  console.log(`  ${summary.sectors} secteurs, marques : ${summary.brands.join(', ')}`);
  console.log(
    `\n${cases} vérifications, ${failed} règle(s) en échec, ${warned} avertissement(s), ${((Date.now() - started) / 1000).toFixed(1)} s`,
  );
  process.exitCode = failed > 0 ? 1 : 0;
}
