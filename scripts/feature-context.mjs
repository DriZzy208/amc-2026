#!/usr/bin/env node
// For agents without repo access (Gemini in the browser): bundle everything the
// agent needs into one markdown file to paste in the chat.
//
//   npm run feature:context -- profil        -> .agent/context-profil.md (+ clipboard if possible)
//
// Paste the reply into .agent/response.md, then: npm run feature:apply -- profil

import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { agentPrompt } from './lib/prompt.mjs';
import { currentBranch, fail, listFeatures, parseArgs, repoRoot, toPosix } from './lib/scope.mjs';

const { positional } = parseArgs(process.argv.slice(2));
const name = positional[0];
const root = repoRoot();
if (!name || !listFeatures(root).includes(name))
  fail('Usage: npm run feature:context -- <feature>');

function walk(rel) {
  const abs = path.join(root, rel);
  if (!existsSync(abs)) return [];
  if (statSync(abs).isFile()) return [rel];
  return readdirSync(abs).flatMap((f) => walk(path.join(rel, f)));
}

function fence(rel) {
  const ext = path.extname(rel).slice(1) || 'text';
  const lang = { ts: 'ts', tsx: 'tsx', md: 'md', json: 'json', mjs: 'js' }[ext] ?? ext;
  return `### ${toPosix(rel)}\n\`\`\`${lang}\n${readFileSync(path.join(root, rel), 'utf8').trimEnd()}\n\`\`\`\n`;
}

const sections = [
  ['Règles du repo', ['AGENTS.md', 'docs/CONVENTIONS.md']],
  ["L'app", ['docs/IDEA.md']],
  [
    'Ta feature (état actuel)',
    walk(`src/features/${name}`).concat(
      walk(`src/app/${name}`),
      walk(`src/app/(tabs)/${name}.tsx`),
    ),
  ],
  ['Code partagé disponible (lecture seule)', walk('src/shared')],
  ['Feature exemple (pattern à suivre)', name === 'example' ? [] : walk('src/features/example')],
];

const deps = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).dependencies;

let out = `${agentPrompt(name, { branch: currentBranch() })}

IMPORTANT, format de réponse: tu n'as pas accès au repo. Pour chaque fichier créé ou modifié,
donne le fichier COMPLET avec exactement ce format (une ligne FILE puis un bloc de code):

FILE: src/features/${name}/screens/MonEcran.tsx
\`\`\`tsx
...contenu complet...
\`\`\`

Les fichiers hors scope seront refusés automatiquement.

# Dépendances disponibles

${Object.keys(deps).join(', ')}
`;

for (const [title, files] of sections) {
  const existing = files.filter((f) => existsSync(path.join(root, f)));
  if (!existing.length) continue;
  out += `\n# ${title}\n\n${existing.map(fence).join('\n')}`;
}

const dir = path.join(root, '.agent');
mkdirSync(dir, { recursive: true });
const file = path.join(dir, `context-${name}.md`);
writeFileSync(file, out);

let copied = false;
for (const cmd of ['pbcopy', 'clip', 'wl-copy', 'xclip -selection clipboard']) {
  try {
    execSync(cmd, { input: out, stdio: ['pipe', 'ignore', 'ignore'] });
    copied = true;
    break;
  } catch {
    // try the next clipboard tool
  }
}

console.log(`
✔ ${toPosix(path.relative(process.cwd(), file))} (${Math.round(out.length / 1000)}k caractères)${copied ? ', copié dans le presse-papier' : ''}

1. Colle-le dans Gemini
2. Colle sa réponse dans .agent/response.md
3. npm run feature:apply -- ${name}
`);
