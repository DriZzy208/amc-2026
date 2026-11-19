#!/usr/bin/env node
// Write files from a chat agent's reply into the repo, refusing anything out of scope.
//
//   npm run feature:apply -- profil                   reads .agent/response.md
//   npm run feature:apply -- profil --from reply.md

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { fail, inScope, listFeatures, parseArgs, repoRoot, toPosix } from './lib/scope.mjs';

const { positional, flags } = parseArgs(process.argv.slice(2));
const name = positional[0];
const root = repoRoot();
if (!name || !listFeatures(root).includes(name))
  fail('Usage: npm run feature:apply -- <feature> [--from fichier.md]');

const source = path.resolve(
  typeof flags.from === 'string' ? flags.from : path.join(root, '.agent/response.md'),
);
if (!existsSync(source)) fail(`Introuvable: ${source}`);

const text = readFileSync(source, 'utf8').replace(/\r\n/g, '\n');
const re = /^\**FILE:\s*`?([^\s`*]+)`?\**\s*\n+```[^\n]*\n([\s\S]*?)\n```/gm;

const written = [];
const refused = [];
for (const [, file, content] of text.matchAll(re)) {
  const rel = toPosix(path.normalize(file));
  if (rel.startsWith('..') || !inScope(rel, name)) {
    refused.push(rel);
    continue;
  }
  const abs = path.join(root, rel);
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, `${content}\n`);
  written.push(rel);
}

if (!written.length && !refused.length) {
  fail(
    'Aucun fichier trouvé. La réponse doit contenir des lignes "FILE: chemin" suivies d\'un bloc de code.',
  );
}

for (const f of written) console.log(`  ✔ ${f}`);
for (const f of refused) console.log(`  ✖ ${f}  (hors scope, ignoré)`);
if (refused.length) {
  console.log(
    `\nLes fichiers refusés vont dans src/features/${name}/REQUESTS.md comme demande au owner.`,
  );
}
console.log('\nEnsuite: npm run check, teste sur ton téléphone, commit.');
