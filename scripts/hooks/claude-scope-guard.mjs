#!/usr/bin/env node
// Claude Code PreToolUse hook (Edit/Write/MultiEdit/NotebookEdit).
// On a feat/* branch, blocks writes outside the feature's folders.
// Exit 2 = block, stderr goes back to Claude so it can adapt.

import path from 'node:path';

import {
  currentBranch,
  featureFromBranch,
  inScope,
  listFeatures,
  repoRoot,
  scopeLines,
  toPosix,
} from '../lib/scope.mjs';

let raw = '';
for await (const chunk of process.stdin) raw += chunk;

let input;
try {
  input = JSON.parse(raw);
} catch {
  process.exit(0);
}

const target = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
if (!target) process.exit(0);

let root;
let branch;
try {
  root = repoRoot(input.cwd || process.cwd());
  branch = currentBranch(root);
} catch {
  process.exit(0);
}

const rel = toPosix(path.relative(root, path.resolve(input.cwd || process.cwd(), target)));

// Outside the repo, or agent scratch space: not our business.
if (rel.startsWith('..') || path.isAbsolute(rel) || rel.startsWith('.agent/')) process.exit(0);

const feature = featureFromBranch(branch, listFeatures(root));
if (!feature || inScope(rel, feature)) process.exit(0);

console.error(`Bloqué: ${rel} est hors du scope de la feature "${feature}" (branche ${branch}).
Fichiers autorisés:
${scopeLines(feature)
  .map((l) => `  - ${l}`)
  .join('\n')}
Ne contourne pas ce blocage. Ajoute plutôt le besoin dans src/features/${feature}/REQUESTS.md
(quoi, pourquoi, bloquant ou non) et trouve une solution locale à la feature en attendant.`);
process.exit(2);
