import { planTotal } from '../../../entities/finance';
import { money } from '../../../shared/lib';
import type { BudgetScreenProps } from '../model/screen-contracts';
import { createCategoryRenderer } from './createFinanceRenderers';
export function BudgetScreen(props: BudgetScreenProps) {
  const {
    cats,
    current,
    totals,
    additionalIncome,
    balanceMode,
    recoverableSavings,
    go,
    begin,
    changeSituation,
    editExistingBudget,
  } = props;
  const row = createCategoryRenderer(props);

  return (
    <>
      <div className="page-heading">
        <h1>Un plan a tu medida.</h1>
        <p>Ajusta tu distribución sin cambiar otros meses.</p>
        <button className="text-btn" onClick={changeSituation}>
          Cambiar mi situación
        </button>
      </div>
      <div className="income-summary">
        <span>{balanceMode ? 'Saldo restante' : 'Sueldo neto mensual'}</span>
        <b>{money(balanceMode ? totals.balance : current.income)}</b>
      </div>
      <div className="income-summary">
        <span>Ingresos adicionales</span>
        <b>{money(additionalIncome)}</b>
      </div>
      <div className="income-summary">
        <span>Presupuesto del mes</span>
        <b>{money(planTotal(cats))}</b>
      </div>
      <div className="allocation">
        <span>
          {balanceMode
            ? 'Saldo fuera del presupuesto'
            : 'Sin asignar del sueldo'}
        </span>
        <strong className={totals.unallocated < 0 ? 'negative' : ''}>
          {money(totals.unallocated)}
        </strong>
      </div>
      <button className="secondary" onClick={editExistingBudget}>
        Editar distribución
      </button>
      <div className="section-heading">
        <h2>Gastos del mes</h2>
      </div>
      {cats.filter((c) => c.kind === 'variable').map(row)}
      <div className="section-heading">
        <h2>Compromisos fijos</h2>
        <button className="text-btn" onClick={() => go('fixed')}>
          Ver pagos
        </button>
      </div>
      {cats.filter((c) => c.kind === 'fixed').map(row)}
      <div className="section-heading">
        <h2>Tu ahorro</h2>
      </div>
      <p className="hint">
        Un aporte separa dinero de tu disponible. Recuperarlo lo devuelve; no
        cuenta como ingreso nuevo. El dinero que dejaste fuera de la app no está
        registrado aquí.
      </p>
      <div className="income-summary">
        <span>Ahorro registrado recuperable</span>
        <b>{money(recoverableSavings)}</b>
      </div>
      <button className="secondary" onClick={() => begin('withdrawal')}>
        Recuperar ahorro
      </button>
      {cats.filter((c) => c.kind === 'saving').map(row)}
    </>
  );
}
