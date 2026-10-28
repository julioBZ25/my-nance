import { useState } from 'react';
export function StoragePanel({
  cloud,
  disabled,
  change,
  error,
  online,
  summary,
}: {
  cloud: boolean;
  disabled: boolean;
  change: () => void;
  error: string;
  online: boolean;
  summary?: string;
}) {
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="demo-note">
      <label className="storage-switch">
        <span>Guardar en la nube</span>
        <span className="switch-control">
          <input
            type="checkbox"
            role="switch"
            checked={cloud}
            disabled={disabled || !online}
            onChange={() => setConfirm(true)}
          />
          <span className="switch-track" aria-hidden="true" />
        </span>
      </label>
      <strong>
        {cloud ? 'Guardado en la nube' : 'Guardado en este dispositivo'}
      </strong>
      <p>
        {cloud
          ? 'Tus cambios se sincronizan con tu cuenta. Puedes acceder desde otros dispositivos.'
          : 'Tus cambios se guardan solo en este navegador. No hay sincronización con tu cuenta.'}
      </p>
      {!online && <p>Conéctate a internet para cambiar el modo de guardado.</p>}
      {confirm && (
        <div
          role="group"
          aria-label={
            cloud
              ? 'Continuar en este dispositivo'
              : 'Llevar mis datos a la nube'
          }
        >
          <h3>
            {cloud
              ? 'Continuar en este dispositivo'
              : 'Llevar mis datos a la nube'}
          </h3>
          <p>
            {cloud
              ? 'Descargaremos la última copia de tu cuenta y reemplazaremos los registros de este navegador. Después, los cambios se guardarán solo aquí. La nube permanecerá intacta.'
              : 'Reemplazaremos los registros de tu cuenta por los de este dispositivo. Después, los nuevos cambios se guardarán en la nube. Conservaremos la copia local. Si la nube cambió desde la última copia, te pediremos otra confirmación.'}
          </p>
          {summary && <p>{summary}</p>}
          <button
            className="primary"
            disabled={disabled}
            onClick={() => {
              setConfirm(false);
              change();
            }}
          >
            {cloud ? 'Descargar y usar aquí' : 'Cargar y usar la nube'}
          </button>
          <button
            className="secondary"
            disabled={disabled}
            onClick={() => setConfirm(false)}
          >
            Cancelar
          </button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
