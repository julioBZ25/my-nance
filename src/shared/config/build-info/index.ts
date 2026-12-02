export type BuildInfo = {
  version: string;
  commit: string;
  branch: string;
  builtAt: string;
};

export function readBuildInfo(env: Record<string, unknown>): BuildInfo | null {
  const {
    VITE_APP_VERSION,
    VITE_APP_COMMIT,
    VITE_APP_BRANCH,
    VITE_APP_BUILT_AT,
  } = env;
  if (
    typeof VITE_APP_VERSION !== 'string' ||
    typeof VITE_APP_COMMIT !== 'string' ||
    typeof VITE_APP_BRANCH !== 'string' ||
    typeof VITE_APP_BUILT_AT !== 'string'
  )
    return null;
  return {
    version: VITE_APP_VERSION,
    commit: VITE_APP_COMMIT,
    branch: VITE_APP_BRANCH,
    builtAt: VITE_APP_BUILT_AT,
  };
}

export const shortCommit = (commit: string) => commit.slice(0, 7);

export function formatBuildInfo(info: BuildInfo) {
  const date = new Date(info.builtAt).toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'America/Lima',
  });
  return `Versión ${info.version} · ${shortCommit(info.commit)} (${info.branch}) · ${date}`;
}

export const buildInfo = readBuildInfo({
  VITE_APP_VERSION: import.meta.env.VITE_APP_VERSION,
  VITE_APP_COMMIT: import.meta.env.VITE_APP_COMMIT,
  VITE_APP_BRANCH: import.meta.env.VITE_APP_BRANCH,
  VITE_APP_BUILT_AT: import.meta.env.VITE_APP_BUILT_AT,
});
