import { CheckIcon, TrashIcon } from '@radix-ui/react-icons';
import { KeyboardInput } from '../../../shared/ui/mobile';

import { money, monthName } from '../../../shared/lib';
import type { TransactionScreenProps } from '../model/screen-contracts';
import { field } from './createFinanceRenderers';
export function TransactionScreen(props: TransactionScreenProps) {
  const {
    month,
    error,
    amount,
    description,
    category,
    date,
    editId,
    cats,
    balanceMode,
    checkpointMonth,
    recoverableAtDate,
    setAmount,
    setDescription,
    setCategory,
    setDate,
    go,
    changeTransactionType,
    save,
  } = props;

  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">
          {editId ? 'EDITAR MOVIMIENTO' : 'UN PASO MÁS DE CLARIDAD'}
        </span>
        <h1>
          {category === 'withdrawal'
            ? 'Tu ahorro, disponible otra vez.'
            : category === 'income'
              ? 'Un ingreso para tu mes.'
              : category === 'saving'
                ? 'Dale espacio a tu futuro.'
                : '¿Qué registramos hoy?'}
        </h1>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <label className="amount-field">
          <span>Importe en soles</span>
          <div>
            <b>S/</b>
            <KeyboardInput
              aria-label="Importe"
              inputMode="decimal"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </label>
        <label className="field">
          Tipo de movimiento
          <select
            aria-label="Tipo de movimiento"
            value={
              category === 'withdrawal'
                ? 'withdrawal'
                : category === 'income'
                  ? 'income'
                  : 'expense'
            }
            onChange={(e) => changeTransactionType(e.target.value)}
          >
            <option value="expense">Gasto o ahorro</option>
            <option value="income">Ingreso adicional</option>
            <option value="withdrawal">Recuperar ahorro</option>
          </select>
        </label>
        {!['income', 'withdrawal'].includes(category) && (
          <label className="field">
            Categoría
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {cats.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {field('Descripción (opcional)', description, setDescription)}
        {field('Fecha', date, setDate, 'date')}
        {checkpointMonth?.balanceDate &&
          (date < checkpointMonth.balanceDate ||
            (!!editId && checkpointMonth.coveredTxIds?.includes(editId))) && (
            <p className="hint" role="status">
              Este movimiento está cubierto por el saldo declarado al{' '}
              {checkpointMonth.balanceDate}. Cambiarlo afecta el historial y el
              presupuesto, pero no vuelve a modificar ese saldo.
            </p>
          )}
        <p className="hint">
          {category === 'withdrawal'
            ? 'Vuelve a tu disponible sin contarse como ingreso. Puedes recuperar hasta ' +
              money(recoverableAtDate) +
              '.'
            : category === 'income'
              ? 'Se sumará al disponible de ' +
                monthName(month) +
                (balanceMode
                  ? ' y a tu saldo restante, sin modificar el saldo inicial ni tus pagos fijos.'
                  : ', sin modificar tu sueldo ni tus pagos fijos.')
              : category === 'saving'
                ? 'Registra el dinero que ya separaste para ahorrar.'
                : 'Se descontará del presupuesto de ' +
                  (cats.find((c) => c.id === category)?.name ||
                    'esta categoría') +
                  '.'}
        </p>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="primary" type="submit">
          <CheckIcon />
          {editId
            ? 'Guardar cambios'
            : category === 'withdrawal'
              ? 'Guardar recuperación'
              : category === 'income'
                ? 'Guardar ingreso'
                : 'Guardar movimiento'}
        </button>
        {editId && (
          <button
            type="button"
            className="delete-btn"
            onClick={() => go('delete')}
          >
            <TrashIcon />
            Eliminar movimiento
          </button>
        )}
      </form>
    </>
  );
}
