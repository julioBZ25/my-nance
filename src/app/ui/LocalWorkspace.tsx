import { useLocalWorkspace } from '../model/use-local-workspace';
import FinanceApplication from './FinanceApplication';
import {
  StoragePanel,
  ReplacementRequired,
  ReplacementNotice,
} from '../../features/choose-storage';
import { useEffect, useState } from 'react';
import type { Store } from '../../entities/finance';
export function LocalWorkspace({
  userId,
  email,
  online,
  activate,
  exit,
}: {
  userId: string;
  email?: string;
  online: boolean;
  activate: (data: Store, approvedRevision?: number) => Promise<void>;
  exit: () => void;
}) {
  const local = useLocalWorkspace(userId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [replacement, setReplacement] = useState<{
    revision: number;
    data: Store;
  } | null>(null);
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
  async function upload(approvedRevision?: number) {
    if (busy || local.saving) return;
    setBusy(true);
    setError('');
    const candidate =
      approvedRevision === undefined
        ? services.repository.load()
        : replacement!.data;
    setReplacement(null);
    try {
      await activate(candidate, approvedRevision);
    } catch (reason) {
      if (reason instanceof ReplacementRequired) {
        setReplacement({ revision: reason.revision, data: candidate });
        return;
      }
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
    <>
      {' '}
      <StoragePanel
        summary={`Movimientos: ${services.repository.load().tx.length} · Meses con presupuesto: ${Object.keys(services.repository.load().months).length}`}
        cloud={false}
        online={online}
        disabled={busy || local.saving || !!replacement}
        change={() => void upload()}
        error={error}
      />
      {replacement && (
        <ReplacementNotice
          destination="cloud"
          busy={busy}
          approve={() => void upload(replacement.revision)}
          cancel={() => setReplacement(null)}
        />
      )}{' '}
    </>
  );
  return (
    <div className="cloud-shell">
      {local.saving && (
        <p className="save-indicator" role="status">
          Guardando…
        </p>
      )}
      {busy && <p role="status">Cargando tus datos a la nube…</p>}
      <div className="cloud-finance" inert={busy || local.saving}>
        <FinanceApplication
          services={{
            ...services,
            storagePanel: panel,
            accountPanel: (
              <>
                {email && <p className="account-email">{email}</p>}
                <button
                  className="secondary account-signout"
                  disabled={busy || local.saving}
                  onClick={exit}
                >
                  Cerrar sesión
                </button>
                <p className="hint">
                  Tus registros locales permanecerán en este navegador. Para
                  volver a entrar necesitarás conexión e iniciar sesión con
                  Google.
                </p>
              </>
            ),
          }}
        />
      </div>
    </div>
  );
}
