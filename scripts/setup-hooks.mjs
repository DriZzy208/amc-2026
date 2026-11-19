// Runs on `npm install` (prepare). Points git at the versioned hooks in .githooks/.
import { execSync } from 'node:child_process';

try {
  execSync('git config core.hooksPath .githooks', { stdio: 'ignore' });
} catch {
  // not a git checkout (CI tarball, etc.)
}
