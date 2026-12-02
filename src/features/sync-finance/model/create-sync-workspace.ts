import {
  assertFinanceStore,
  type CloudSnapshot,
  type FinanceRepository,
  type Store,
} from '../../../entities/finance';
export type SyncState = {
  status: 'saved' | 'pending' | 'saving' | 'error';
  message: string;
  conflict: boolean;
};
type Remote = { save: (data: Store, revision: number) => Promise<number> };
type Outbox = { data: Store; revision: number };
export function createSyncWorkspace(
  snapshot: CloudSnapshot,
  remote: Remote,
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  key: string,
  delay = 1500,
) {
  let current = snapshot.data;
  let revision = snapshot.revision;
  let pending: Store | null = null;
  let running = false;
  let disposed = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastFailure:
    'conflict' | 'limit' | 'network' | 'restored' | 'storage' | null = null;
  let state: SyncState = {
    status: 'saved',
    message: 'Sincronizado con tu cuenta',
    conflict: false,
  };
  const listeners = new Set<() => void>();
  function update(next: SyncState) {
    state = next;
    listeners.forEach((listener) => listener());
  }
  function persist() {
    storage.setItem(
      key,
      JSON.stringify({ data: current, revision, savedAt: Date.now() }),
    );
  }
  try {
    const saved: Outbox | null = JSON.parse(storage.getItem(key) || 'null');
    if (saved) {
      assertFinanceStore(saved.data);
      if (!Number.isSafeInteger(saved.revision)) throw new Error();
      current = saved.data;
      pending = saved.data;
      lastFailure = 'restored';
      state = {
        status: 'error',
        message:
          'Hay cambios pendientes de esta sesión. Revísalos antes de reintentar.',
        conflict: saved.revision !== revision,
      };
    }
  } catch {
    lastFailure = 'restored';
    state = {
      status: 'error',
      message:
        'No se pudo recuperar el respaldo pendiente. Conserva esta pestaña y revisa el almacenamiento del navegador.',
      conflict: true,
    };
  }
  async function flush() {
    if (running || !pending || disposed || state.conflict) return;
    clearTimeout(timer);
    running = true;
    const candidate = pending;
    pending = null;
    update({
      status: 'saving',
      message: 'Guardando cambios…',
      conflict: false,
    });
    try {
      revision = await remote.save(candidate, revision);
      lastFailure = null;
      if (pending) {
        persist();
        update({
          status: 'pending',
          message: 'Hay cambios pendientes',
          conflict: false,
        });
      } else {
        storage.removeItem(key);
        update({
          status: 'saved',
          message: 'Sincronizado con tu cuenta',
          conflict: false,
        });
      }
    } catch (error) {
      pending ??= candidate;
      const code = (error as { code?: string }).code;
      lastFailure =
        code === '40001' ? 'conflict' : code === 'P0001' ? 'limit' : 'network';
      update({
        status: 'error',
        conflict: code === '40001',
        message:
          code === '40001'
            ? 'Tu cuenta cambió en otra pestaña. Exporta tus pendientes antes de recargar.'
            : code === 'P0001'
              ? 'Se alcanzó un límite de uso de dev. Conservamos tus cambios pendientes.'
              : 'No se pudo sincronizar. Tus cambios siguen pendientes en esta pestaña.',
      });
    } finally {
      running = false;
      if (pending && state.status === 'pending' && !disposed)
        timer = setTimeout(() => void flush(), delay);
    }
  }
  const repository: FinanceRepository = {
    load: () => current,
    save(data) {
      current = data;
      pending = data;
      let storageError = false;
      try {
        persist();
      } catch {
        storageError = true;
      }
      if (storageError) {
        lastFailure = 'storage';
        update({
          status: 'error',
          message:
            'No hay respaldo local disponible. Exporta antes de cerrar o reintenta guardar.',
          conflict: state.conflict,
        });
        return;
      }
      if (state.status === 'error') return;
      update({
        status: 'pending',
        message: 'Hay cambios pendientes',
        conflict: false,
      });
      clearTimeout(timer);
      timer = setTimeout(() => void flush(), delay);
    },
  };
  return {
    repository,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => state,
    getRevision: () => revision,
    flush,
    retryAfterReconnect() {
      if (state.status === 'error' && lastFailure === 'network') void flush();
    },
    hasPending: () => !!pending || running || state.status === 'error',
    exportPending: () => JSON.stringify(current, null, 2),
    discardPending() {
      storage.removeItem(key);
    },
    dispose() {
      disposed = true;
      clearTimeout(timer);
      listeners.clear();
    },
  };
}
export type SyncWorkspace = ReturnType<typeof createSyncWorkspace>;
