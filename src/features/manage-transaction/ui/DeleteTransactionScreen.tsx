import { financeViews } from '../../../shared/config/navigation';
import { TrashIcon } from '@radix-ui/react-icons';

import type { DeleteTransactionScreenProps } from '../model/form-contracts';
export function DeleteTransactionScreen(props: DeleteTransactionScreenProps) {
  const { error, category, go, deleteTransaction } = props;
  return (
    <div className="empty">
      <TrashIcon />
      <h1>¿Eliminar este movimiento?</h1>
      <p>
        {category === 'withdrawal'
          ? 'El dinero volverá al ahorro registrado y se restará del saldo actual.'
          : category === 'income'
            ? 'El ingreso se restará del saldo actual de este mes.'
            : 'El importe volverá al saldo actual de tu mes.'}
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" onClick={deleteTransaction}>
        Sí, eliminar
      </button>
      <button
        className="secondary"
        onClick={() => go(financeViews.transaction)}
      >
        Conservar movimiento
      </button>
    </div>
  );
}
