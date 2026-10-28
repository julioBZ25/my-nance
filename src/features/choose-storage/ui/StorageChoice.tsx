import type { StorageMode } from '../model/storage-preferences';
export function StorageChoice({
  choose,
  busy,
  error,
}: {
  choose: (mode: StorageMode) => void;
  busy: boolean;
  error: string;
}) {
  return (
    <main className="auth-panel storage-choice">
      <h1>¿Dónde quieres guardar tus datos?</h1>
      <section>
        <h2>En este dispositivo · Gratis</h2>
        <p>
          Tus registros financieros se guardan en este navegador. Después del
          primer acceso puedes usarlo sin conexión. Si tu cuenta ya tiene
          registros, descargaremos su última copia antes de empezar.
        </p>
        <p className="hint">
          No podremos recuperarlos si se elimina el almacenamiento o pierdes el
          dispositivo.
        </p>
        <button disabled={busy} onClick={() => choose('local')}>
          Usar en este dispositivo
        </button>
      </section>
      <section>
        <h2>En la nube</h2>
        <p>
          Guarda tus registros con tu cuenta y accede desde otros dispositivos.
          Habilitado sin cobros por ahora.
        </p>
        <button disabled={busy} onClick={() => choose('cloud')}>
          Usar la nube
        </button>
      </section>
      {error && <p role="alert">{error}</p>}
    </main>
  );
}
