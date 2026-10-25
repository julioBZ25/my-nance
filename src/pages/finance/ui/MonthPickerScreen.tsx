import { CheckIcon } from '@radix-ui/react-icons';
import { monthName } from '../../../shared/lib';
import type { MonthPickerScreenProps } from '../model/screen-contracts';
export function MonthPickerScreen(props: MonthPickerScreenProps) {
  const { configuredMonths, setMonth, go } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Cada mes tiene su historia.</h1>
        <p>Consulta tu historial o prepara el siguiente mes.</p>
      </div>
      {Array.from({ length: 15 }, (_, i) => {
        const d = new Date(2026, 9 + i, 1),
          m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return (
          <button
            className="month-option"
            key={m}
            onClick={() => {
              setMonth(m);
              go('main');
            }}
          >
            <span>{monthName(m)}</span>
            {configuredMonths.includes(m) ? (
              <CheckIcon />
            ) : (
              <span className="muted">Preparar</span>
            )}
          </button>
        );
      })}
    </>
  );
}
