import { money, monthName } from '../../../shared/lib';
import type { BalanceBreakdownScreenProps } from '../model/screen-contracts';
export function BalanceBreakdownScreen(props: BalanceBreakdownScreenProps) {
  const { month, totals, available, balanceMode } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Así calculamos tu disponible.</h1>
        <p>{monthName(month)}</p>
      </div>
      <div className="income-summary">
        <span>{balanceMode ? 'Presupuesto del mes' : 'Sueldo del mes'}</span>
        <b>{money(totals.planned)}</b>
      </div>
      <div className="income-summary">
        <span>Ingresos adicionales</span>
        <b>+ {money(totals.additional)}</b>
      </div>
      <div className="income-summary">
        <span>Ahorro recuperado</span>
        <b>+ {money(totals.recovered)}</b>
      </div>
      <div className="income-summary">
        <span>Gastos registrados</span>
        <b>− {money(totals.expenses)}</b>
      </div>
      <div className="income-summary">
        <span>Aportes de ahorro</span>
        <b>− {money(totals.savings)}</b>
      </div>
      <div className="income-summary">
        <span>Pagos fijos pendientes</span>
        <b>− {money(totals.pending)}</b>
      </div>
      <div className="allocation">
        <span>Disponible</span>
        <strong>{money(available)}</strong>
      </div>
      <p className="hint">
        {balanceMode
          ? 'El disponible también está limitado por tu saldo restante después de reservar los pagos pendientes.'
          : 'El sueldo se considera disponible una vez por mes preparado. No registres el mismo sueldo como ingreso adicional.'}{' '}
        Los pagos fijos registrados reemplazan su reserva pendiente; no se
        descuentan dos veces.
      </p>
    </>
  );
}
