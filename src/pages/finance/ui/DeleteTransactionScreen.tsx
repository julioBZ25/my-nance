import { TrashIcon } from '@radix-ui/react-icons';

import type { DeleteTransactionScreenProps } from '../model/screen-contracts';
export function DeleteTransactionScreen(props: DeleteTransactionScreenProps) {
  const { error, category, go, deleteTransaction } = props;
  return (
    <div className="empty">
      <TrashIcon />
      <h1>¿Eliminar este movimiento?</h1>
      <p>
        {category === 'withdrawal'
          ? 'El dinero volverá al ahorro registrado y se restará del disponible.'
          : category === 'income'
            ? 'El ingreso se restará del disponible de este mes.'
            : 'El importe volverá al disponible de tu mes.'}
      </p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="primary" onClick={deleteTransaction}>
        Sí, eliminar
      </button>
      <button className="secondary" onClick={() => go('register')}>
        Conservar movimiento
      </button>
    </div>
  );
}
