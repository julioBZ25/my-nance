import { CheckIcon } from '@radix-ui/react-icons';
import { money } from '../../../shared/lib';
import type { FixedPaymentsScreenProps } from '../model/screen-contracts';
export function FixedPaymentsScreen(props: FixedPaymentsScreenProps) {
  const { cats, pending, spent, beginFixedPayment } = props;
  return (
    <>
      <div className="page-heading">
        <h1>Lo que falta pagar.</h1>
        <p>
          Estos compromisos se restan del disponible. Si falta dinero, siguen
          pendientes de cubrir; no significa que ya estén financiados.
        </p>
      </div>
      <div className="balance-number small">{money(pending)}</div>
      {cats
        .filter((c) => c.kind === 'fixed')
        .map((c) => (
          <div className="fixed-row" key={c.id}>
            <span>
              <strong>{c.name}</strong>
              <small>{money(c.budget)} al mes</small>
            </span>
            {spent(c.id) >= c.budget ? (
              <span className="paid">
                <CheckIcon />
                Pagado
              </span>
            ) : (
              <button className="text-btn" onClick={() => beginFixedPayment(c)}>
                Pagar {money(Math.max(0, c.budget - spent(c.id)))}
              </button>
            )}
          </div>
        ))}
    </>
  );
}
