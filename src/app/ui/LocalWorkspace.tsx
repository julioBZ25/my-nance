import { useLocalWorkspace } from '../model/use-local-workspace';
import FinanceApplication from './FinanceApplication';
import { StoragePanel } from '../../features/choose-storage';
import { useEffect, useState } from 'react';
import type { Store } from '../../entities/finance';
export function LocalWorkspace({
  userId,
  online,
  activate,
  exit,
}: {
  userId: string;
  online: boolean;
  activate: (data: Store) => Promise<void>;
  exit: () => void;
}) {
  const local = useLocalWorkspace(userId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!busy) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);
  if (!local.services)
    return (
      <main className="auth-panel">
        <p role={local.error ? 'alert' : 'status'}>
          {local.error || 'Abriendo tus datos locales…'}
        </p>
        {local.error && <button onClick={local.retry}>Reintentar</button>}
        <button onClick={exit}>Volver al acceso</button>
      </main>
    );
  const services = local.services;
  async function upload() {
    if (busy || local.saving) return;
    setBusy(true);
    setError('');
    try {
      await activate(services.repository.load());
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : 'No se pudo cargar. Tus datos locales permanecen intactos.',
      );
    } finally {
      setBusy(false);
    }
  }
  const panel = (
    <StoragePanel
      summary={`Movimientos: ${services.repository.load().tx.length} · Meses con presupuesto: ${Object.keys(services.repository.load().months).length}`}
      cloud={false}
      online={online}
      disabled={busy || local.saving}
      change={() => void upload()}
      error={error}
    />
  );
  return (
    <div className="cloud-shell">
      <div className="cloud-toolbar">
        <span role="status">
          {local.saving
            ? 'Guardando en este dispositivo…'
            : 'En este dispositivo'}
        </span>
        <button disabled={busy || local.saving} onClick={exit}>
          Salir del espacio local
        </button>
      </div>
      {busy && <p role="status">Cargando tus datos a la nube…</p>}
      <div className="cloud-finance" inert={busy || local.saving}>
        <FinanceApplication services={{ ...services, storagePanel: panel }} />
      </div>
    </div>
  );
}
