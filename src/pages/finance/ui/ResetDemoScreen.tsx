import type { ResetDemoScreenProps } from '../model/screen-contracts';
export function ResetDemoScreen(props: ResetDemoScreenProps) {
  const { go, resetDemo } = props;
  return (
    <div className="empty">
      <h1>¿Volver al inicio?</h1>
      <p>
        Se eliminarán los cambios locales y volverán los datos de demostración.
      </p>
      <button className="primary" onClick={resetDemo}>
        Restablecer datos
      </button>
      <button className="secondary" onClick={() => go('profile')}>
        Conservar mis cambios
      </button>
    </div>
  );
}
