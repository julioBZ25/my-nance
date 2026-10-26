import {
  type NavigateFinance,
  financeViews,
} from '../../../../shared/config/navigation';
export interface PersonalStartScreenProps {
  go: NavigateFinance;
  exportCSV: () => void;
  startPersonalConfiguration: () => void;
}

export function PersonalStartScreen(props: PersonalStartScreenProps) {
  const { go, exportCSV, startPersonalConfiguration } = props;
  return (
    <div className="empty">
      <h1>Empecemos con tus datos.</h1>
      <p>
        La configuración comenzará vacía. Al guardar reemplazará la demo y sus
        movimientos. Puedes exportarla antes de continuar.
      </p>
      <button className="secondary" onClick={exportCSV}>
        Exportar movimientos
      </button>
      <button className="primary" onClick={startPersonalConfiguration}>
        Continuar con mis datos
      </button>
      <button className="secondary" onClick={() => go(financeViews.main)}>
        Conservar demo
      </button>
    </div>
  );
}
