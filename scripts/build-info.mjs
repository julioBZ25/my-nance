import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function git(args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

export function readBuildInfo(env = process.env, now = new Date()) {
  const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
  const commit =
    env.WORKERS_CI_COMMIT_SHA ||
    env.GITHUB_SHA ||
    git(['rev-parse', 'HEAD']) ||
    'unknown';
  const branch =
    env.WORKERS_CI_BRANCH ||
    env.GITHUB_REF_NAME ||
    git(['rev-parse', '--abbrev-ref', 'HEAD']) ||
    'unknown';
  return {
    version,
    commit,
    branch,
    builtAt: now.toISOString(),
  };
}
