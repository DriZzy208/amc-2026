// Single source of truth for "which files belong to which feature".
// Used by the Claude Code hook, the git pre-commit hook, CI and feature:apply.

import { execSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

export const FEATURE_NAME = /^[a-z][a-z0-9-]*$/;

export function git(cmd, opts = {}) {
  return execSync(`git ${cmd}`, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...opts,
  }).trim();
}

export function repoRoot(cwd = process.cwd()) {
  return git('rev-parse --show-toplevel', { cwd });
}

export function currentBranch(cwd = process.cwd()) {
  if (process.env.GITHUB_HEAD_REF) return process.env.GITHUB_HEAD_REF;
  try {
    // works on a fresh repo with no commits, unlike rev-parse
    return git('symbolic-ref --short -q HEAD', { cwd });
  } catch {
    return 'HEAD'; // detached
  }
}

export function listFeatures(root) {
  const dir = path.join(root, 'src', 'features');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);
}

/** Paths a feature branch is allowed to touch (posix, relative to repo root). */
export function scopeOf(name) {
  return {
    dirs: [`src/features/${name}/`, `src/app/${name}/`, `assets/${name}/`],
    files: [`src/app/(tabs)/${name}.tsx`],
  };
}

export function scopeLines(name) {
  const { dirs, files } = scopeOf(name);
  return [...dirs.map((d) => `${d}**`), ...files];
}

export function inScope(file, name) {
  const f = toPosix(file);
  const { dirs, files } = scopeOf(name);
  return files.includes(f) || dirs.some((d) => f.startsWith(d));
}

/** feat/<name> or feat/<name>-<anything> -> <name> (longest existing feature wins). */
export function featureFromBranch(branch, features) {
  if (!branch.startsWith('feat/')) return null;
  const rest = branch.slice('feat/'.length);
  const matches = features.filter((f) => rest === f || rest.startsWith(`${f}-`));
  return matches.sort((a, b) => b.length - a.length)[0] ?? null;
}

export function isFeatureBranch(branch) {
  return branch.startsWith('feat/');
}

export function toPosix(p) {
  return p.split(path.sep).join('/').replace(/^\.\//, '');
}

export function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) flags[key] = true;
      else flags[key] = argv[++i];
    } else positional.push(a);
  }
  return { positional, flags };
}

export function fail(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}
