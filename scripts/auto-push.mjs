import { execSync } from 'node:child_process';

const env = {
  ...process.env,
  GIT_TERMINAL_PROMPT: '0',
  GCM_INTERACTIVE: 'never',
};

function run(cmd, options = {}) {
  return execSync(cmd, {
    stdio: 'pipe',
    encoding: 'utf-8',
    env,
    ...options,
  }).trim();
}

const msgArg = process.argv.slice(2).join(' ').trim();
const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
const commitMsg = msgArg || `chore: sync site updates (${timestamp})`;

try {
  const status = run('git status --porcelain');
  if (status) {
    console.log('[auto-push] Staging all changes...');
    run('git add -A', { stdio: 'inherit' });
    console.log(`[auto-push] Committing: ${commitMsg}`);
    run(`git commit -m "${commitMsg.replace(/"/g, '\\"')}"`, { stdio: 'inherit' });
  } else {
    console.log('[auto-push] Working tree clean, checking unpushed commits...');
  }

  console.log('[auto-push] Pushing to origin main (non-interactive)...');
  run('git push -u origin main', { stdio: 'inherit' });
  console.log('[auto-push] Done! Pushed cleanly to origin/main.');
} catch (err) {
  console.error('[auto-push] Push failed (non-interactive mode prevented hanging).');
  if (err?.stderr) console.error(String(err.stderr));
  process.exit(1);
}
