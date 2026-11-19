#!/usr/bin/env node
// Fails if a feat/* branch touches files outside its feature.
//
//   node scripts/check-scope.mjs            diff vs origin/main (CI, npm run check)
//   node scripts/check-scope.mjs --staged   staged files (git pre-commit hook)

import {
  currentBranch,
  featureFromBranch,
  git,
  inScope,
  isFeatureBranch,
  listFeatures,
  parseArgs,
  repoRoot,
  scopeLines,
} from './lib/scope.mjs';

const { flags } = parseArgs(process.argv.slice(2));
const root = repoRoot();
const branch = currentBranch();

if (!isFeatureBranch(branch)) {
  if (!flags.staged)
    console.log(`scope: ${branch} n'est pas une branche feat/*, pas de vérification.`);
  process.exit(0);
}

const feature = featureFromBranch(branch, listFeatures(root));
if (!feature) {
  console.error(`✖ scope: ${branch} ne correspond à aucune feature dans src/features/.`);
  console.error('  Nomme la branche feat/<feature> ou feat/<feature>-<suffixe>.');
  process.exit(1);
}

let files;
if (flags.staged) {
  files = git('diff --cached --name-only', { cwd: root });
} else {
  const base =
    typeof flags.base === 'string'
      ? flags.base
      : process.env.GITHUB_BASE_REF
        ? `origin/${process.env.GITHUB_BASE_REF}`
        : 'origin/main';
  try {
    files = git(`diff --name-only ${base}...HEAD`, { cwd: root });
  } catch {
    files = git('diff --name-only main...HEAD', { cwd: root });
  }
}

const outside = files
  .split('\n')
  .filter(Boolean)
  .filter((f) => !inScope(f, feature));

if (outside.length) {
  console.error(`\n✖ ${branch} modifie des fichiers hors de la feature "${feature}":\n`);
  for (const f of outside) console.error(`    ${f}`);
  console.error(
    `\n  Scope autorisé:\n${scopeLines(feature)
      .map((l) => `    ${l}`)
      .join('\n')}`,
  );
  console.error(`\n  Annule ces changements (git restore --staged --worktree <fichier>) et écris le besoin
  dans src/features/${feature}/REQUESTS.md. Le owner de main s'en occupe.\n`);
  process.exit(1);
}

if (!flags.staged) console.log(`✔ scope: tous les fichiers sont dans "${feature}".`);
