import { execSync } from 'node:child_process';

const env = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  GCM_INTERACTIVE: 'never',
};

function runCapture(cmd) {
  return execSync(cmd, {
    stdio: 'pipe',
    encoding: 'utf-8',
    env,
  }).trim();
}

function runInherit(cmd) {
  execSync(cmd, {
    stdio: 'inherit',
    env,
  });
}

const msgArg = process.argv.slice(2).join(' ').trim();
const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
const commitMsg = msgArg || `chore: sync site updates (${timestamp})`;

try {
  const status = runCapture('git status --porcelain');
  if (status) {
    console.log('[auto-push] Staging all changes...');
    runInherit('git add -A');
    console.log(`[auto-push] Committing: ${commitMsg}`);
    runInherit(`git commit -m "${commitMsg.replace(/"/g, '\\"')}"`);
  } else {
    console.log('[auto-push] Working tree clean, checking unpushed commits...');
  }

  console.log('[auto-push] Pushing to origin main (non-interactive)...');
  runInherit('git push -u origin main');
  console.log('[auto-push] Done! Pushed cleanly to origin/main.');
} catch (err) {
  console.error('[auto-push] Push failed (non-interactive mode prevented hanging).');
  if (err?.message) console.error(err.message);
  process.exit(1);
}
