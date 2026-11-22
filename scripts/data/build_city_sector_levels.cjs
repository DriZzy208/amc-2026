// Adds the Ville tab's risk model to assets/data/citywide/sectors.json and counts the scores of the
// addresses outside addresses.json. Runs the app's own TypeScript, so a sector always reads like its
// buildings. Run after build_city_sectors.py:  node scripts/data/build_city_sector_levels.cjs
/* global __dirname */
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');

const ROOT = path.resolve(__dirname, '../..');
const resolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  let target = request;
  if (request.startsWith('@/assets/')) target = path.join(ROOT, request.slice(2));
  else if (request.startsWith('@/')) target = path.join(ROOT, 'src', request.slice(2));
  return resolveFilename.call(this, target, ...rest);
};
require.extensions['.ts'] = (module, file) => {
  const options = { module: 'CommonJS', target: 'ES2022', esModuleInterop: true };
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: options });
  module._compile(outputText, file);
};
require.extensions['.png'] = (module) => {
  module.exports = 0; // Images are not used here.
};
const load = Module._load;
const stub = new Proxy({}, { get: (_, key) => (key === '__esModule' ? true : () => ({})) });
Module._load = function (request, ...rest) {
  if (request === '@/features/batiment') {
    return {
      ...load.call(this, path.join(ROOT, 'src/features/batiment/addressRisk.ts'), ...rest),
      ...load.call(this, path.join(ROOT, 'src/features/batiment/buildingScore.ts'), ...rest),
    };
  }
  if (/^(@expo-google-fonts|@react-native|react-native|expo|@expo)/.test(request)) return stub;
  return load.call(this, request, ...rest);
};

const { loadAllCityAddresses } = require(path.join(ROOT, 'src/shared/data/citywide.ts'));
const { addressScoreWithoutLead } = require(path.join(ROOT, 'src/features/batiment/addressRisk.ts'));
const { computeSectorStats } = require(path.join(ROOT, 'src/features/ville/sectorStats.ts'));

const sectorsPath = path.join(ROOT, 'assets/data/citywide/sectors.json');
const sectors = JSON.parse(fs.readFileSync(sectorsPath, 'utf8'));
const addresses = loadAllCityAddresses();
const stats = computeSectorStats(addresses, sectors);
for (const sector of sectors) {
  const computed = stats.get(sector.id);
  if (!computed || computed.addresses !== sector.stats.addresses) {
    throw new Error(`Different addresses in ${sector.id}`);
  }
  if (JSON.stringify(computed.targets) !== JSON.stringify(sector.stats.targets)) {
    throw new Error(`Different targets in ${sector.id}`);
  }
  sector.stats = computed;
}
fs.writeFileSync(sectorsPath, JSON.stringify(sectors));

const counts = new Map();
for (const address of addresses) {
  const score = addressScoreWithoutLead(address);
  if (score !== null) counts.set(score, (counts.get(score) ?? 0) + 1);
}
const scoreCounts = [...counts].sort((a, b) => a[0] - b[0]);
fs.writeFileSync(path.join(ROOT, 'assets/data/citywide/scoreCounts.json'), JSON.stringify(scoreCounts));
console.log(JSON.stringify({ addresses: addresses.length, sectors: sectors.length, scored: scoreCounts.reduce((t, c) => t + c[1], 0), values: scoreCounts.length }));
