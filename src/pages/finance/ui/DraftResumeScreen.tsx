import type { DraftResumeScreenProps } from '../model/screen-contracts';
export function DraftResumeScreen(props: DraftResumeScreenProps) {
  const { resumeDraft, requestDraftDiscard } = props;
  return (
    <div className="empty">
      <h1>Tu presupuesto sigue aquí.</h1>
      <p>
        Tienes un borrador sin guardar. Tus saldos y movimientos todavía no han
        cambiado.
      </p>
      <button className="primary" onClick={resumeDraft}>
        Retomar borrador
      </button>
      <button className="secondary" onClick={requestDraftDiscard}>
        Descartar borrador
      </button>
    </div>
  );
}
