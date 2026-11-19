#!/usr/bin/env node
// Start working on a feature: fresh branch from origin/main + the prompt for your agent.
//
//   npm run feature:start -- profil                       branch feat/profil, in this folder
//   npm run feature:start -- profil --worktree            same, in a separate folder (../<repo>-profil)
//   npm run feature:start -- profil --as api --worktree --focus "données + hooks"
//                                                         2nd agent on the same feature: feat/profil-api

import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { agentPrompt } from './lib/prompt.mjs';
import { FEATURE_NAME, fail, git, listFeatures, parseArgs, repoRoot } from './lib/scope.mjs';

const { positional, flags } = parseArgs(process.argv.slice(2));
const name = positional[0];
if (!name || !FEATURE_NAME.test(name)) {
  fail('Usage: npm run feature:start -- <feature> [--worktree] [--as <suffixe>] [--focus "..."]');
}

const root = repoRoot();

const hasRemote = git('remote', { cwd: root }).split('\n').includes('origin');
if (hasRemote) {
  console.log('→ git fetch origin');
  git('fetch origin --prune', { cwd: root });
}
const base = hasRemote ? 'origin/main' : 'main';

// The feature must exist on main (scaffolded by the owner with feature:new).
const featuresOnMain = git(`ls-tree -d --name-only ${base}:src/features`, { cwd: root }).split(
  '\n',
);
if (!featuresOnMain.includes(name)) {
  const local = listFeatures(root).join(', ');
  fail(`"${name}" n'existe pas sur ${base}. Features connues: ${local || 'aucune'}.
  Le owner doit d'abord faire: npm run feature:new -- ${name}`);
}

const suffix = typeof flags.as === 'string' ? flags.as : null;
const branch = `feat/${name}${suffix ? `-${suffix}` : ''}`;
const branchExists = (() => {
  try {
    git(`rev-parse --verify --quiet refs/heads/${branch}`, { cwd: root });
    return true;
  } catch {
    return false;
  }
})();

let workdir = root;

if (flags.worktree) {
  workdir = path.resolve(root, '..', `${path.basename(root)}-${name}${suffix ? `-${suffix}` : ''}`);
  if (existsSync(workdir))
    fail(`${workdir} existe déjà. Va dedans directement, ou: git worktree remove "${workdir}"`);

  console.log(`→ worktree ${workdir}`);
  git(
    branchExists
      ? `worktree add "${workdir}" ${branch}`
      : `worktree add -b ${branch} "${workdir}" ${base}`,
    { cwd: root },
  );

  for (const env of ['.env', '.env.local']) {
    if (existsSync(path.join(root, env)))
      copyFileSync(path.join(root, env), path.join(workdir, env));
  }

  console.log('→ npm ci (cache local, ça devrait être rapide)');
  execSync('npm ci --prefer-offline --no-audit --no-fund', { cwd: workdir, stdio: 'inherit' });
} else {
  const dirty = git('status --porcelain', { cwd: root });
  if (dirty) fail('Tu as des changements non commités. Commit/stash avant, ou utilise --worktree.');

  console.log(`→ git switch ${branch}`);
  git(branchExists ? `switch ${branch}` : `switch -c ${branch} ${base}`, { cwd: root });
}

const prompt = agentPrompt(name, {
  branch,
  focus: typeof flags.focus === 'string' ? flags.focus : null,
});
const agentDir = path.join(workdir, '.agent');
mkdirSync(agentDir, { recursive: true });
writeFileSync(path.join(agentDir, 'PROMPT.md'), prompt);

const rel = path.relative(process.cwd(), workdir) || '.';
const line = '─'.repeat(70);
console.log(`
✔ Prêt sur ${branch}${flags.worktree ? ` dans ${rel}` : ''}

Lancer ton agent ${flags.worktree ? `(depuis ${rel})` : ''}:
  Claude Code : claude "$(cat .agent/PROMPT.md)"
  Codex       : codex "$(cat .agent/PROMPT.md)"
  Gemini web  : npm run feature:context -- ${name}   (puis colle le fichier généré)

Prompt (aussi dans .agent/PROMPT.md):
${line}
${prompt}
${line}
${flags.worktree ? `\nDeux serveurs Expo en même temps? Dans le worktree: npx expo start --port 8082\n` : ''}`);
