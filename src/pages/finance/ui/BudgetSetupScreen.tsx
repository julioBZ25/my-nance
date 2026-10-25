import { PlusIcon, ArrowRightIcon, TrashIcon } from '@radix-ui/react-icons';
import { KeyboardInput } from '../../../shared/ui/mobile';
import { planTotal } from '../../../entities/finance';
import { money, monthName } from '../../../shared/lib';
import type { BudgetSetupScreenProps } from '../model/screen-contracts';
import { field } from './createFinanceRenderers';
export function BudgetSetupScreen(props: BudgetSetupScreenProps) {
  const {
    month,
    view,
    step,
    error,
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

  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">
          {view === 'setup' ? `PASO ${step + 1} DE 3` : 'TU DISTRIBUCIÓN'}
        </span>
        <h1>
          {view === 'setup' && step === 0
            ? mode === 'balance'
              ? 'Empecemos con lo que tienes.'
              : 'Empecemos por tu sueldo.'
            : view === 'setup' && step === 1
              ? 'Primero, tus compromisos.'
              : 'Tu dinero, a tu manera.'}
        </h1>
        <p>
          {view === 'setup' && step === 0
            ? mode === 'balance'
              ? '¿Cuánto dinero tienes para cubrir tus gastos?'
              : '¿Cuánto recibes después de descuentos? Incluye quincena y fin de mes.'
            : 'Los cambios se guardan solo para ' + monthName(month) + '.'}
        </p>
      </div>
      {(view === 'editbudget' || step === 0) &&
        (mode === 'salary' ? (
          field('Sueldo neto mensual (S/)', income, setIncome, 'number')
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
              ¿Cuánto dinero tienes disponible hoy? Los movimientos ya
              registrados hasta esa fecha están incluidos en ese saldo y no se
              descontarán otra vez. Los posteriores sí lo modificarán. Para
              nuevos registros del mismo día, usa solo los que aún no estén
              incluidos en el importe declarado.
            </p>
          </>
        ) : (
          <>
            <div className="income-summary">
              <span>Saldo restante</span>
              <b>{money(totals.balance)}</b>
            </div>
            <button className="text-btn" onClick={updateStartingBalance}>
              Actualizar saldo disponible
            </button>
          </>
        ))}
      {mode === 'balance' && (view === 'editbudget' || step === 0) && (
        <p className="hint">
          Incluye solo el dinero que administrarás aquí. Lo que no gastes
          continúa al siguiente mes; no vuelve a sumarse.
        </p>
      )}
      {(view === 'editbudget' || step > 0) && (
        <>
          {draft
            .filter(
              (c) =>
                view === 'editbudget' ||
                (step === 1 ? c.kind === 'fixed' : c.kind !== 'fixed'),
            )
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
                  onChange={(e) => changeCategoryBudget(c.id, e.target.value)}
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
          <div className="add-category">
            {(view === 'editbudget' || step === 2) && (
              <label className="field">
                Tipo de concepto
                <select
                  value={catKind}
                  onChange={(e) =>
                    setCatKind(
                      e.target.value as 'fixed' | 'variable' | 'saving',
                    )
                  }
                >
                  <option value="variable">Gasto variable</option>
                  <option value="fixed">Pago fijo</option>
                  <option value="saving">Meta de ahorro</option>
                </select>
              </label>
            )}
            {field('Nuevo concepto', catName, setCatName)}
            {field('Monto (S/)', catValue, setCatValue, 'number')}
            <button className="secondary" onClick={addDraftCategory}>
              <PlusIcon />
              Agregar concepto
            </button>
          </div>
          <div className="allocation">
            <span>
              {step === 1 && view === 'setup'
                ? 'Pagos fijos'
                : 'Presupuesto del mes'}
            </span>
            <strong>
              {money(
                planTotal(
                  draft.filter((c) =>
                    view === 'setup' && step === 1 ? c.kind === 'fixed' : true,
                  ),
                ),
              )}
            </strong>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="primary" onClick={continueBudget}>
        {view === 'setup' && step < 2 ? 'Continuar' : 'Revisar presupuesto'}
        <ArrowRightIcon />
      </button>
      {view === 'setup' && step === 2 && mode === 'salary' && (
        <button className="secondary" onClick={generateProposal}>
          Generar propuesta automática
        </button>
      )}
    </>
  );
}
