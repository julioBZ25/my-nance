import { money, monthName } from '../../../../shared/lib';
import type { monthTotals } from '../../../../entities/finance';
type FinanceTotals = ReturnType<typeof monthTotals>;
export interface BalanceBreakdownScreenProps {
  month: string;
  totals: FinanceTotals;
  currentBalance: number;
  balanceMode: boolean;
}

export function BalanceBreakdownScreen(props: BalanceBreakdownScreenProps) {
  const { month, totals, currentBalance, balanceMode } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Así calculamos tu saldo actual.</h1>
        <p>{monthName(month)}</p>
      </div>
      <div className="income-summary">
        <span>
          {balanceMode ? 'Saldo de referencia' : 'Sueldo neto del mes'}
        </span>
        <b>{money(totals.cashflow.reference)}</b>
      </div>
      <div className="income-summary">
        <span>Ingresos adicionales</span>
        <b>+ {money(totals.cashflow.additional)}</b>
      </div>
      <div className="income-summary">
        <span>Ahorro recuperado</span>
        <b>+ {money(totals.cashflow.recovered)}</b>
      </div>
      <div className="income-summary">
        <span>Gastos registrados</span>
        <b>− {money(totals.cashflow.expenses)}</b>
      </div>
      <div className="income-summary">
        <span>Aportes de ahorro</span>
        <b>− {money(totals.cashflow.savings)}</b>
      </div>
      <div className="allocation">
        <span>Saldo actual</span>
        <strong>{money(currentBalance)}</strong>
      </div>
      <div className="income-summary">
        <span>Pagos fijos pendientes · sin descontar</span>
        <b>{money(totals.pending)}</b>
      </div>
      <p className="hint">
        Configurar un compromiso o una meta no mueve dinero. El saldo baja al
        registrar un pago, gasto o aporte de ahorro. Los ingresos adicionales y
        el ahorro recuperado lo aumentan.
      </p>
      <p className="hint">
        {balanceMode
          ? 'El saldo de referencia incluye el dinero anterior al periodo y los movimientos cubiertos por el saldo declarado. Aquí solo sumamos o restamos los que todavía lo modifican.'
          : 'El sueldo se cuenta una vez por mes preparado. No lo registres también como ingreso adicional. Este saldo corresponde al mes seleccionado.'}
      </p>
    </>
  );
}
