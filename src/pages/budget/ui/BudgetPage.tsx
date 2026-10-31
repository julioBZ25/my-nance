import { financeViews } from '../../../shared/config/navigation';
import { planTotal } from '../../../entities/finance';
import { money } from '../../../shared/lib';
import type { BudgetPageProps } from '../model/props';
import { createCategoryRenderer } from '../../../widgets/finance-workspace';
export function BudgetPage(props: BudgetPageProps) {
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
        <h1>Tu presupuesto del mes.</h1>
        <p>Consulta lo que has gastado y cuánto te queda en cada categoría.</p>
        <button className="text-btn" onClick={changeSituation}>
          Cambiar mi situación
        </button>
      </div>
      <div className="income-summary">
        <span>{balanceMode ? 'Saldo actual' : 'Sueldo neto mensual'}</span>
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
          {totals.unallocated < 0
            ? balanceMode
              ? 'Falta para cubrir el plan'
              : 'Asignado por encima del sueldo'
            : 'Por distribuir'}
        </span>
        <strong className={totals.unallocated < 0 ? 'negative' : ''}>
          {money(Math.abs(totals.unallocated))}
        </strong>
      </div>
      <button className="secondary" onClick={editExistingBudget}>
        Editar distribución
      </button>
      <div className="section-heading">
        <h2>Gastos variables</h2>
      </div>
      {cats.filter((c) => c.kind === 'variable').map(row)}
      <div className="section-heading">
        <h2>Pagos fijos</h2>
        <button
          className="text-btn"
          onClick={() => go(financeViews.fixedPayments)}
        >
          Ver pagos
        </button>
      </div>
      {cats.filter((c) => c.kind === 'fixed').map(row)}
      <div className="section-heading">
        <h2>Tu ahorro</h2>
      </div>
      <p className="hint">
        Crear una meta no cambia tu saldo. Registrar un aporte reduce tu saldo
        actual; recuperar ese ahorro lo aumenta, sin contar como un ingreso
        nuevo. Aquí solo se muestra el ahorro registrado en la app.
      </p>
      <div className="income-summary">
        <span>Ahorro que puedes recuperar</span>
        <b>{money(recoverableSavings)}</b>
      </div>
      <button className="secondary" onClick={() => begin('withdrawal')}>
        Recuperar ahorro
      </button>
      {cats.filter((c) => c.kind === 'saving').map(row)}
    </>
  );
}
