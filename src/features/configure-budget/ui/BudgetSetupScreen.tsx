import { BudgetAllocationSummary } from './BudgetAllocationSummary';
import { useEffect, useRef } from 'react';
import { financeViews } from '../../../shared/config/navigation';
import { PlusIcon, ArrowRightIcon, TrashIcon } from '@radix-ui/react-icons';
import { KeyboardInput } from '../../../shared/ui/mobile';
import { planTotal } from '../../../entities/finance';
import { money, monthName } from '../../../shared/lib';
import type { BudgetSetupScreenProps } from '../model/form-contracts';
import { field } from '../../../shared/ui/form-field';
export function BudgetSetupScreen(props: BudgetSetupScreenProps) {
  const {
    month,
    view,
    step,
    error,
    proposalMessage,
    proposalConfirmation,
    confirmProposal,
    cancelProposal,
    budgetFunds,
    preview,
    balanceDate,
    rebase,
    catKind,
    mode,
    income,
    draft,
    catName,
    catValue,
    totals,
    setBalanceDate,
    setIncome,
    setCatName,
    setCatValue,
    removeDraftCategory,
    setCatKind,
    changeCategoryBudget,
    generateProposal,
    updateStartingBalance,
    addDraftCategory,
    continueBudget,
  } = props;

  const confirmationRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (proposalConfirmation) confirmationRef.current?.focus();
  }, [proposalConfirmation]);
  const setup = view === financeViews.budgetSetup;
  const commitments = setup && step < 2;
  const distribution = !commitments;
  const fixedTotal = planTotal(draft.filter((c) => c.kind === 'fixed'));
  const remaining =
    mode === 'balance'
      ? Math.round((preview.currentBalance - preview.pending) * 100) / 100
      : Math.round((budgetFunds - fixedTotal) * 100) / 100;
  const unallocated = preview.unallocated;
  const allocationSummary = (
    <BudgetAllocationSummary
      mode={mode}
      budgetFunds={budgetFunds}
      preview={preview}
      fixedTotal={fixedTotal}
      remaining={remaining}
      commitments={commitments}
    />
  );
  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">
          {setup ? `PASO ${commitments ? 1 : 2} DE 2` : 'TU DISTRIBUCIÓN'}
        </span>
        <h1>
          {commitments ? 'Dinero y pagos fijos.' : 'Distribuye el restante.'}
        </h1>
        <p>
          {commitments
            ? 'Indica cuánto dinero usarás y tus pagos fijos de ' +
              monthName(month) +
              '.'
            : 'Decide cuánto destinarás a tus gastos variables y al ahorro. Puedes dejar una parte sin asignar.'}
        </p>
      </div>
      {(view === financeViews.budgetEdit || commitments) &&
        (mode === 'salary' ? (
          <>
            {field('Sueldo neto mensual (S/)', income, setIncome, 'number')}
            <p className="hint">
              Lo que recibes después de descuentos, antes de pagar tus gastos.
            </p>
          </>
        ) : rebase ? (
          <>
            {field(
              'Dinero disponible en esa fecha (S/)',
              income,
              setIncome,
              'number',
            )}
            {field('Fecha del saldo', balanceDate, setBalanceDate, 'date')}
            <p className="hint">
              Los movimientos ya registrados hasta esa fecha se consideran
              incluidos en este saldo. No se descontarán otra vez. Después de
              actualizarlo, registra solo los movimientos que aún no estén
              incluidos, también si son del mismo día.
            </p>
          </>
        ) : (
          <>
            <div className="income-summary">
              <span>Saldo actual</span>
              <b>{money(totals.balance)}</b>
            </div>
            <button className="text-btn" onClick={updateStartingBalance}>
              Actualizar saldo actual
            </button>
          </>
        ))}
      {mode === 'balance' &&
        (view === financeViews.budgetEdit || commitments) && (
          <p className="hint">
            Incluye solo el dinero que usarás aquí. El saldo que quede pasa al
            siguiente mes sin sumarse otra vez.
          </p>
        )}
      {distribution && allocationSummary}
      {view === financeViews.budgetSetup && step === 2 && mode === 'salary' && (
        <>
          <button
            className="secondary"
            disabled={remaining <= 0}
            onClick={() => generateProposal()}
          >
            Sugerir distribución
          </button>
          <details className="budget-help">
            <summary>¿Cómo se calcula la sugerencia?</summary>
            <p className="hint">
              {remaining <= 0
                ? 'Tus pagos fijos igualan o superan tu sueldo. No queda dinero para repartir. Puedes continuar y guardar el presupuesto.'
                : 'Sugerimos repartir lo que queda después de los pagos fijos: 50% para alimentación, transporte y salud; 30% para ocio y gastos personales; y 20% para ahorro. Puedes cambiar los importes.'}
            </p>
          </details>
        </>
      )}
      {proposalConfirmation && (
        <section
          className="proposal-message"
          aria-label="Confirmar nueva distribución"
          ref={confirmationRef}
          tabIndex={-1}
        >
          <h2>¿Reemplazar tu distribución?</h2>
          <p>
            Se recalcularán los importes de tus gastos variables y metas de
            ahorro. Tus pagos fijos y movimientos registrados se conservan.
          </p>
          <button className="secondary" onClick={cancelProposal}>
            Mantener mi distribución
          </button>
          <button className="primary" onClick={confirmProposal}>
            Reemplazar distribución
          </button>
        </section>
      )}
      {proposalMessage && (
        <p className="proposal-message" role="status">
          {proposalMessage}
        </p>
      )}
      {distribution && (
        <p className="hint">
          Tus pagos fijos ya están incluidos en el plan. Añade aquí solo gastos
          aparte, como taxis que no cubre tu movilidad mensual. Asignar estos
          importes no registra pagos ni gastos.
        </p>
      )}
      {(view === financeViews.budgetEdit || setup) && (
        <>
          {(['fixed', 'variable', 'saving'] as const)
            .filter(
              (kind) =>
                view === financeViews.budgetEdit ||
                (commitments ? kind === 'fixed' : kind !== 'fixed'),
            )
            .map((kind) => (
              <section className="budget-category-group" key={kind}>
                <h2>
                  {kind === 'fixed'
                    ? 'Pagos fijos'
                    : kind === 'saving'
                      ? 'Metas de ahorro'
                      : 'Gastos variables'}
                </h2>
                {draft.filter((c) => c.kind === kind).length === 0 && (
                  <p className="hint">
                    {kind === 'fixed'
                      ? 'Añade tus pagos habituales, como alquiler o servicios.'
                      : kind === 'saving'
                        ? 'Opcional: reserva dinero para una meta.'
                        : mode === 'salary'
                          ? 'Añade categorías o usa la distribución sugerida.'
                          : 'Añade las categorías que necesitas para este mes.'}
                  </p>
                )}
                {draft
                  .filter((c) => c.kind === kind)
                  .map((c) => (
                    <div className="budget-edit-row" key={c.id}>
                      <label htmlFor={'budget-' + c.id}>
                        {c.name}
                        <small>
                          {c.kind === 'fixed'
                            ? 'Pago fijo'
                            : c.kind === 'saving'
                              ? 'Meta de ahorro'
                              : 'Gasto variable'}
                        </small>
                      </label>
                      <KeyboardInput
                        id={'budget-' + c.id}
                        aria-label={'Presupuesto de ' + c.name}
                        type="number"
                        step="0.01"
                        min="0"
                        value={c.budget}
                        onChange={(e) =>
                          changeCategoryBudget(c.id, e.target.value)
                        }
                      />
                      <button
                        aria-label={'Quitar ' + c.name}
                        className="icon-btn"
                        onClick={() => removeDraftCategory(c.id)}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  ))}
              </section>
            ))}
          <div className="add-category">
            {distribution && (
              <label className="field">
                Tipo
                <select
                  value={catKind}
                  onChange={(e) =>
                    setCatKind(
                      e.target.value as 'fixed' | 'variable' | 'saving',
                    )
                  }
                >
                  <option value="variable">Gasto variable</option>
                  {!setup && <option value="fixed">Pago fijo</option>}
                  <option value="saving">Meta de ahorro</option>
                </select>
              </label>
            )}
            {field(
              commitments
                ? 'Nombre del pago fijo'
                : 'Nombre de la categoría o meta',
              catName,
              setCatName,
            )}
            {field('Monto (S/)', catValue, setCatValue, 'number')}
            <button className="secondary" onClick={addDraftCategory}>
              <PlusIcon />
              {commitments ? 'Agregar pago fijo' : 'Agregar categoría o meta'}
            </button>
          </div>
          {commitments && allocationSummary}
        </>
      )}
      {distribution && mode === 'balance' && (
        <p className="hint">
          Asigna los importes que necesites. Añade una meta de ahorro solo si
          quieres reservar parte de tu saldo.
        </p>
      )}
      {distribution &&
        mode === 'salary' &&
        unallocated < 0 &&
        preview.shortfall === 0 && (
          <p className="proposal-message" role="status">
            Tus ingresos adicionales o el ahorro que recuperaste este mes cubren
            lo asignado por encima del sueldo.
          </p>
        )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {!proposalConfirmation && (
        <button className="primary" onClick={continueBudget}>
          {view === financeViews.budgetSetup && step < 2
            ? 'Distribuir el restante'
            : 'Revisar presupuesto'}
          <ArrowRightIcon />
        </button>
      )}
    </>
  );
}
