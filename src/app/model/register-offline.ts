let waiting: ServiceWorker | null = null;
let nextCommit: string | null = null;
const listeners = new Set<() => void>();

function track(worker: ServiceWorker | null) {
  if (!worker || !navigator.serviceWorker.controller) return;
  waiting = worker;
  listeners.forEach((listener) => listener());
  void fetch('/version.json', { cache: 'no-store' })
    .then((response) => (response.ok ? response.json() : null))
    .then((info: { commit?: unknown } | null) => {
      if (typeof info?.commit !== 'string') return;
      nextCommit = info.commit;
      listeners.forEach((listener) => listener());
    })
    .catch(() => {});
}

export function subscribeUpdate(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const hasUpdate = () => waiting !== null;
export const getNextCommit = () => nextCommit;

export function applyUpdate() {
  if (!waiting) return;
  navigator.serviceWorker.addEventListener(
    'controllerchange',
    () => window.location.reload(),
    { once: true },
  );
  waiting.postMessage('SKIP_WAITING');
}

export function registerOffline() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void navigator.serviceWorker
      .register('/sw.js', { updateViaCache: 'none' })
      .then((registration) => {
        track(registration.waiting);
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed') track(worker);
          });
        });
      })
      .catch(() => {
        console.warn('No se pudo preparar la apertura sin conexión.');
      });
  }
}
