import type { ReactNode } from 'react';
import type { useSyncRecovery } from '../model/use-sync-recovery';
export function SyncStatusPanel({
  recovery,
  actions,
}: {
  recovery: ReturnType<typeof useSyncRecovery>;
  actions?: ReactNode;
}) {
  return (
    <>
      <header className="cloud-toolbar">
        <p role={recovery.state.status === 'error' ? 'alert' : 'status'}>
          {recovery.state.message}
        </p>
        {actions}
      </header>
      {recovery.state.status === 'error' && (
        <section className="sync-actions">
          {!recovery.state.conflict && (
            <button onClick={() => void recovery.retry()}>
              Reintentar guardado
            </button>
          )}
          <button onClick={recovery.exportPending}>Exportar pendientes</button>
          <button onClick={recovery.reloadRemote}>
            Cargar versión del servidor
          </button>
          <p>
            El respaldo de pendientes se conserva en esta pestaña. No cierres el
            navegador sin sincronizar o exportar.
          </p>
        </section>
      )}
    </>
  );
}
