import type { SyncWorkspace } from '../model/create-sync-workspace';
export function downloadBackup(sync: SyncWorkspace) {
  const url = URL.createObjectURL(
    new Blob([sync.exportPending()], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'my-nance-pendientes.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
