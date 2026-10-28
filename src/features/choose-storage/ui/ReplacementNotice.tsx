export function ReplacementNotice({
  destination,
  busy,
  approve,
  cancel,
}: {
  destination: 'local' | 'cloud';
  busy: boolean;
  approve: () => void;
  cancel: () => void;
}) {
  return (
    <section
      className="replacement-notice"
      role="alertdialog"
      aria-modal="false"
      aria-labelledby="replacement-heading"
      aria-describedby="replacement-description"
      tabIndex={-1}
      ref={(element) => {
        element?.focus();
      }}
    >
      <h3 id="replacement-heading">
        {destination === 'cloud'
          ? 'Tu cuenta tiene cambios diferentes o más recientes'
          : 'Este dispositivo ya tiene registros'}
      </h3>
      <p id="replacement-description">
        {destination === 'cloud'
          ? 'Reemplazarás todos los registros de la nube por los de este dispositivo. Los cambios que solo estén en la nube dejarán de estar allí. No se combinarán las copias.'
          : 'Reemplazarás los registros de este navegador por la última copia de la nube. Los cambios que solo estén aquí dejarán de estar en la copia local. La nube permanecerá intacta.'}
      </p>
      <button className="primary" disabled={busy} onClick={approve}>
        {destination === 'cloud'
          ? 'Reemplazar y usar la nube'
          : 'Reemplazar y usar aquí'}
      </button>
      <button className="secondary" disabled={busy} onClick={cancel}>
        Cancelar
      </button>
    </section>
  );
}
