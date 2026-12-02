import { useEffect, useSyncExternalStore } from 'react';
import type { SyncWorkspace } from './create-sync-workspace';
import { downloadBackup } from '../lib/download-backup';
export function useSyncRecovery(sync: SyncWorkspace, reload: () => void) {
  const state = useSyncExternalStore(sync.subscribe, sync.getSnapshot);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (sync.hasPending()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [sync]);
  useEffect(() => {
    const retry = () => sync.retryAfterReconnect();
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [sync]);
  function reloadRemote() {
    if (
      sync.hasPending() &&
      !window.confirm(
        'Se descartarán los cambios pendientes de esta pestaña. Exporta tu respaldo antes de continuar. ¿Cargar la versión del servidor?',
      )
    )
      return;
    sync.discardPending();
    reload();
  }
  return {
    state,
    hasPending: sync.hasPending(),
    reloadRemote,
    retry: () => sync.flush(),
    exportPending: () => downloadBackup(sync),
  };
}
