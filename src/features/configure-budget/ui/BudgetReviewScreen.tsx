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
        <h1>Revisa tu presupuesto.</h1>
        <p>Así quedaría tu presupuesto de {monthName(month)}.</p>
      </div>
      <div className="income-summary">
        <span>
          {mode === 'salary'
            ? 'Sueldo neto mensual'
            : rebase
              ? 'Saldo que indicaste'
              : 'Saldo actual'}
        </span>
        <b>{money(budgetFunds)}</b>
      </div>
      <div className="income-summary">
        <span>Pagos fijos previstos</span>
        <b>{money(planTotal(draft.filter((c) => c.kind === 'fixed')))}</b>
      </div>
      <div className="income-summary">
        <span>Gastos variables previstos</span>
        <b>{money(planTotal(draft.filter((c) => c.kind === 'variable')))}</b>
      </div>
      <div className="income-summary">
        <span>Metas de ahorro</span>
        <b>{money(planTotal(draft.filter((c) => c.kind === 'saving')))}</b>
      </div>
      <div className="allocation">
        <span>Presupuesto del mes</span>
        <strong>{money(planTotal(draft))}</strong>
      </div>
      <div className="income-summary">
        <span>
          {preview.unallocated < 0
            ? mode === 'salary'
              ? 'Asignado por encima del sueldo'
              : 'Falta para cubrir el plan'
            : 'Por distribuir'}
        </span>
        <b>{money(Math.abs(preview.unallocated))}</b>
      </div>
      <details className="budget-details">
        <summary>Ver detalle por categoría</summary>
        {(['fixed', 'variable', 'saving'] as const).map((kind) => {
          const categories = draft.filter((c) => c.kind === kind);
          return (
            categories.length > 0 && (
              <section className="budget-category-group" key={kind}>
                <h2>
                  {kind === 'fixed'
                    ? 'Pagos fijos'
                    : kind === 'variable'
                      ? 'Gastos variables'
                      : 'Metas de ahorro'}
                </h2>
                {categories.map((c) => (
                  <div className="income-summary" key={c.id}>
                    <span>{c.name}</span>
                    <b>{money(c.budget)}</b>
                  </div>
                ))}
              </section>
            )
          );
        })}
      </details>
      <p className="hint">
        Asignar estos importes no registra pagos ni gastos. Tu saldo refleja los
        fondos y movimientos que has registrado.
      </p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="allocation">
        <span>Saldo actual</span>
        <strong className={preview.currentBalance < 0 ? 'negative' : ''}>
          {money(preview.currentBalance)}
        </strong>
      </div>
      {mode === 'salary' &&
        preview.unallocated < 0 &&
        preview.shortfall === 0 && (
          <p className="proposal-message" role="status">
            Asignaste {money(-preview.unallocated)} por encima de tu sueldo. Tus
            ingresos adicionales o el ahorro que recuperaste este mes cubren la
            diferencia.
          </p>
        )}
      {preview.shortfall > 0 && (
        <p className="funding-warning" role="status">
          Te faltan {money(preview.shortfall)} para cubrir el plan. Puedes
          guardarlo y ajustar los importes después.
        </p>
      )}
      {mode === 'balance' && rebase && (
        <p className="hint">
          Saldo que indicaste al {balanceDate}: {money(Number(income))}. Se
          incluyen {includedMovements} movimientos ya registrados hasta esa
          fecha. Los posteriores modificarán el saldo.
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
