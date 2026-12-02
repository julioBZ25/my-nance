import {
  type NavigateFinance,
  financeViews,
} from '../../../../shared/config/navigation';
import { CheckIcon } from '@radix-ui/react-icons';
import { monthTitle, todayDate } from '../../../../shared/lib';
import { pickerMonths } from '../../model/picker-months';
export interface MonthPickerScreenProps {
  month: string;
  configuredMonths: string[];
  setMonth: (value: string) => void;
  go: NavigateFinance;
}

export function MonthPickerScreen(props: MonthPickerScreenProps) {
  const { month, configuredMonths, setMonth, go } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Cada mes tiene su historia.</h1>
        <p>Consulta tu historial o prepara el siguiente mes.</p>
      </div>
      {pickerMonths(configuredMonths, month, todayDate().slice(0, 7)).map(
        (m) => (
          <button
            className="month-option"
            key={m}
            onClick={() => {
              setMonth(m);
              go(financeViews.main);
            }}
          >
            <span>{monthTitle(m)}</span>
            {configuredMonths.includes(m) ? (
              <CheckIcon />
            ) : (
              <span className="muted">Preparar</span>
            )}
          </button>
        ),
      )}
    </>
  );
}
