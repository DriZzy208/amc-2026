#!/usr/bin/env node
// Scaffold a feature on main (owner only). Run this for every feature right after
// the planning discussion, commit, push, then everyone branches off.
//
//   npm run feature:new -- profil --tab "Profil" --sf person.crop.circle --md person
//   npm run feature:new -- onboarding            (no tab, route at /onboarding)

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import {
  FEATURE_NAME,
  currentBranch,
  fail,
  parseArgs,
  repoRoot,
  scopeLines,
} from './lib/scope.mjs';

const { positional, flags } = parseArgs(process.argv.slice(2));
const name = positional[0];

if (!name || !FEATURE_NAME.test(name)) {
  fail(
    'Usage: npm run feature:new -- <nom-en-kebab-case> [--tab "Label"] [--sf symbol] [--md icon]',
  );
}

const root = repoRoot();
const branch = currentBranch();
if (branch !== 'main' && !branch.startsWith('core/')) {
  fail(`feature:new se lance sur main (ou une branche core/*). Branche actuelle: ${branch}`);
}

const featureDir = path.join(root, 'src/features', name);
if (existsSync(featureDir)) fail(`La feature "${name}" existe déjà.`);

const pascal = name
  .split('-')
  .map((s) => s[0].toUpperCase() + s.slice(1))
  .join('');
const label = typeof flags.tab === 'string' ? flags.tab : null;

function write(rel, content) {
  const abs = path.join(root, rel);
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, content);
  console.log(`  + ${rel}`);
}

console.log(`\nFeature "${name}"`);

write(
  `src/features/${name}/FEATURE.md`,
  `# Feature: ${name}

<!-- Rempli par l'équipe après la discussion. C'est ce que l'agent lit en premier. -->

## Objectif

À compléter: ce que l'utilisateur peut faire grâce à cette feature, en 2-3 phrases.

## Écrans

- [ ] ${pascal}Screen: ...

## Données

Ce que la feature lit et écrit. Tant que le backend n'est pas branché: données mockées dans \`api.ts\`.

## Hors scope

Ce que cette feature ne fait PAS (géré par une autre feature ou par main).

## Scope fichiers (imposé par les hooks et la CI)

${scopeLines(name)
  .map((l) => `- \`${l}\``)
  .join('\n')}
`,
);

write(
  `src/features/${name}/REQUESTS.md`,
  `# Demandes hors scope: ${name}

Ce dont cette feature a besoin en dehors de son dossier (composant dans shared, dépendance npm,
changement de thème, donnée d'une autre feature...). Le owner de main s'en occupe.

<!-- Format: - [ ] quoi / pourquoi / bloquant? -->
`,
);

write(
  `src/features/${name}/screens/${pascal}Screen.tsx`,
  `import { EmptyState, Screen } from '@/shared/ui';

export function ${pascal}Screen() {
  return (
    <Screen>
      <EmptyState title="${label ?? pascal}" message="À construire" icon="construct-outline" />
    </Screen>
  );
}
`,
);

write(
  `src/features/${name}/index.ts`,
  `export { ${pascal}Screen } from './screens/${pascal}Screen';
`,
);

if (label) {
  write(
    `src/app/(tabs)/${name}.tsx`,
    `import { ${pascal}Screen } from '@/features/${name}';

export default ${pascal}Screen;
`,
  );

  const tabsFile = path.join(root, 'src/shared/config/tabs.ts');
  const src = readFileSync(tabsFile, 'utf8');
  const sf = typeof flags.sf === 'string' ? flags.sf : 'circle';
  const md = typeof flags.md === 'string' ? flags.md : 'circle';
  const entry = `  { route: '${name}', label: '${label.replace(/'/g, "\\'")}', sf: '${sf}', md: '${md}' },\n`;
  writeFileSync(tabsFile, src.replace('  // tabs:end', `${entry}  // tabs:end`));
  console.log('  ~ src/shared/config/tabs.ts');
} else {
  write(
    `src/app/${name}/index.tsx`,
    `import { ${pascal}Screen } from '@/features/${name}';

export default ${pascal}Screen;
`,
  );
}

console.log(`
Ensuite:
  1. Compléter src/features/${name}/FEATURE.md (objectif, écrans, données, hors scope)
  2. git add -A && git commit -m "scaffold ${name}" && git push
  3. La personne responsable fait: npm run feature:start -- ${name}
`);
