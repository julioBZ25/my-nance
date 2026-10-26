import { CheckIcon } from '@radix-ui/react-icons';
import { planTotal } from '../../../entities/finance';
import { money, monthName } from '../../../shared/lib';
import type { BudgetReviewScreenProps } from '../model/form-contracts';
export function BudgetReviewScreen(props: BudgetReviewScreenProps) {
  const {
    month,
    error,
    balanceDate,
    rebase,
    mode,
    income,
    draft,
    preview,
    budgetFunds,
    includedMovements,
    saveBudget,
    editDraftDistribution,
  } = props;
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">TU PRESUPUESTO</span>
        <h1>Todo empieza con un plan.</h1>
        <p>Revisa los importes para {monthName(month)}.</p>
      </div>
      <div className="income-summary">
        <span>
          {mode === 'salary'
            ? 'Sueldo neto mensual'
            : rebase
              ? 'Saldo declarado'
              : 'Saldo actual'}
        </span>
        <b>{money(budgetFunds)}</b>
      </div>
      <div className="income-summary">
        <span>Pagos fijos previstos</span>
        <b>{money(planTotal(draft.filter((c) => c.kind === 'fixed')))}</b>
      </div>
      <div className="income-summary">
        <span>Límites variables y metas de ahorro</span>
        <b>{money(planTotal(draft.filter((c) => c.kind !== 'fixed')))}</b>
      </div>
      <div className="allocation">
        <span>Presupuesto del mes</span>
        <strong>{money(planTotal(draft))}</strong>
      </div>
      <div className="income-summary">
        <span>
          {mode === 'salary'
            ? 'Sin asignar del sueldo'
            : 'Saldo fuera del presupuesto'}
        </span>
        <b>{money(preview.unallocated)}</b>
      </div>
      <p className="hint">
        Guardar este plan no descuenta dinero. El saldo cambia cuando registras
        pagos, gastos, aportes de ahorro o ingresos.
      </p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="allocation">
        <span>Saldo actual al guardar</span>
        <strong className={preview.currentBalance < 0 ? 'negative' : ''}>
          {money(preview.currentBalance)}
        </strong>
      </div>
      {preview.shortfall > 0 && (
        <p className="funding-warning" role="status">
          Tu plan supera los fondos en {money(preview.shortfall)}. Puedes
          guardar tus compromisos y ajustar el plan después.
        </p>
      )}
      {mode === 'balance' && rebase && (
        <p className="hint">
          Saldo declarado al {balanceDate}: {money(Number(income))}. Se incluyen{' '}
          {includedMovements} movimientos anteriores o de esa fecha. Los
          posteriores se aplican al saldo.
        </p>
      )}
      <button className="primary" onClick={saveBudget}>
        <CheckIcon />
        Guardar presupuesto
      </button>
      <button className="secondary" onClick={editDraftDistribution}>
        Editar distribución
      </button>
    </>
  );
}
