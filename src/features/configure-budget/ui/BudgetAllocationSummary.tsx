import { money } from '../../../shared/lib';
import type { BudgetSetupScreenProps } from '../model/form-contracts';
type Props = Pick<
  BudgetSetupScreenProps,
  'mode' | 'budgetFunds' | 'preview'
> & {
  fixedTotal: number;
  remaining: number;
  commitments: boolean;
};
export function BudgetAllocationSummary({
  mode,
  budgetFunds,
  preview,
  fixedTotal,
  remaining,
  commitments,
}: Props) {
  const unallocated = preview.unallocated;
  return (
    <section className="budget-context" aria-label="Dinero para distribuir">
      <div className="income-summary">
        <span>
          {mode === 'balance' ? 'Saldo actual' : 'Sueldo neto mensual'}
        </span>
        <b>
          {money(mode === 'balance' ? preview.currentBalance : budgetFunds)}
        </b>
      </div>
      <div className="income-summary">
        <span>
          {mode === 'balance'
            ? 'Pagos fijos pendientes'
            : 'Pagos fijos previstos'}
        </span>
        <b>{money(mode === 'balance' ? preview.pending : fixedTotal)}</b>
      </div>
      <div className="budget-available" role="status">
        <span>
          {commitments
            ? 'Después de tus pagos fijos'
            : unallocated < 0
              ? mode === 'salary'
                ? 'Asignado por encima del sueldo'
                : 'Falta para cubrir el plan'
              : 'Por distribuir'}
        </span>
        <strong
          className={
            (commitments ? remaining : unallocated) < 0 ? 'negative' : ''
          }
        >
          {money(commitments ? remaining : Math.abs(unallocated))}
        </strong>
      </div>
      {(commitments ? remaining < 0 : preview.shortfall > 0) && (
        <p className="funding-warning">
          Puedes guardar este presupuesto aunque falte dinero. Ajusta los
          importes cuando lo necesites.
        </p>
      )}
    </section>
  );
}
