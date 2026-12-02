import { CheckIcon } from '@radix-ui/react-icons';
import { money } from '../../../../shared/lib';
import type { Cat } from '../../../../entities/finance';
export interface FixedPaymentsScreenProps {
  cats: Cat[];
  pending: number;
  error: string;
  spent: (id: string) => number;
  beginFixedPayment: (category: Cat) => void;
  payFixedNow: (category: Cat) => Promise<void>;
}

export function FixedPaymentsScreen(props: FixedPaymentsScreenProps) {
  const { cats, pending, error, spent, beginFixedPayment, payFixedNow } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Lo que falta pagar.</h1>
        <p>
          Estos importes están previstos y todavía no se han descontado de tu
          saldo. Registra cada pago cuando lo realices.
        </p>
      </div>
      <div className="balance-number small">{money(pending)}</div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {cats
        .filter((c) => c.kind === 'fixed')
        .map((c) => {
          const left = Math.max(0, c.budget - spent(c.id));
          return (
            <div className="fixed-row" key={c.id}>
              <span>
                <strong>{c.name}</strong>
                <small>
                  {money(c.budget)} al mes
                  {left > 0 && left < c.budget
                    ? ' · Pendiente: ' + money(left)
                    : ''}
                </small>
              </span>
              {left <= 0 ? (
                <span className="paid">
                  <CheckIcon />
                  Pagado
                </span>
              ) : (
                <span className="fixed-actions">
                  <button
                    className="text-btn"
                    onClick={() => void payFixedNow(c)}
                  >
                    Marcar pagado · {money(left)}
                  </button>
                  <button
                    className="text-btn muted-link"
                    onClick={() => beginFixedPayment(c)}
                  >
                    Otro importe
                  </button>
                </span>
              )}
            </div>
          );
        })}
    </>
  );
}
