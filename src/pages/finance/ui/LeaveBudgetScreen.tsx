import type { LeaveBudgetScreenProps } from '../model/screen-contracts';
export function LeaveBudgetScreen(props: LeaveBudgetScreenProps) {
  const { continueEditing, keepDraftAndLeave, discardBudgetChanges } = props;
  return (
    <div className="empty">
      <h1>¿Qué hacemos con tu borrador?</h1>
      <p>Tus datos actuales no cambiarán hasta guardar el presupuesto.</p>
      <button className="primary" onClick={continueEditing}>
        Seguir editando
      </button>
      <button className="secondary" onClick={keepDraftAndLeave}>
        Guardar borrador y salir
      </button>
      <button className="delete-btn" onClick={discardBudgetChanges}>
        Descartar cambios
      </button>
    </div>
  );
}
