import { financeViews, financeTabs } from '../../../shared/config/navigation';
import { PieChartIcon, PlusIcon, ArrowRightIcon } from '@radix-ui/react-icons';
import { money, todayDate } from '../../../shared/lib';
import type { HomePageProps } from '../model/props';
import {
  createCategoryRenderer,
  createTransactionRenderer,
} from '../../../widgets/finance-workspace';
export function HomePage(props: HomePageProps) {
  const {
    month,
    cats,
    totals,
    pending,
    currentBalance,
    balanceMode,
    today,
    setTab,
    go,
    spent,
    begin,
  } = props;
  const transaction = createTransactionRenderer(props);
  const row = createCategoryRenderer(props);

  return (
    <>
      <section className="balance">
        <h1>Así va tu mes.</h1>
        <p>Saldo actual{balanceMode ? '' : ' del mes'}</p>
        <div
          className={'balance-number ' + (currentBalance < 0 ? 'negative' : '')}
        >
          {money(currentBalance)}
        </div>
        <p>
          Después de tus movimientos registrados. Los pagos pendientes aún no
          están descontados.
        </p>
        <div className="income-summary">
          <span>
            {balanceMode ? 'Saldo de referencia' : 'Sueldo neto del mes'}
          </span>
          <b>{money(totals.cashflow.reference)}</b>
        </div>
        {pending > 0 && (
          <p role="status">
            Tienes {money(pending)} en pagos fijos pendientes.
          </p>
        )}
        {totals.shortfall > 0 && (
          <p className="funding-warning" role="status">
            Faltan {money(totals.shortfall)} para cubrir el plan del mes. Tus
            compromisos siguen registrados.
          </p>
        )}
        <div className="balance-links">
          <button
            className="text-btn"
            onClick={() => go(financeViews.balanceBreakdown)}
          >
            Ver cómo se calcula
          </button>
          <button
            className="text-btn"
            onClick={() => go(financeViews.monthSummary)}
          >
            Ver resumen del mes
          </button>
        </div>
        <button className="primary" onClick={() => begin()}>
          <PlusIcon />
          Registrar movimiento
        </button>
      </section>
      <section className="today">
        <div className="section-heading">
          <h2>
            {todayDate().startsWith(month)
              ? 'Hoy, ' +
                // oxlint-disable-next-line react/purity
                new Date().toLocaleDateString('es-PE', {
                  day: 'numeric',
                  month: 'long',
                })
              : 'Sin movimientos de hoy en este mes'}
          </h2>
          <span>
            Gastado hoy: <b>{money(today.reduce((s, t) => s + t.amount, 0))}</b>
          </span>
        </div>
        {today.length ? (
          today.map(transaction)
        ) : (
          <p className="muted">Aún no hay movimientos para este día.</p>
        )}
      </section>
      <section>
        <div className="section-heading">
          <h2>Tu presupuesto</h2>
          <button
            className="text-btn"
            onClick={() => setTab(financeTabs.budget)}
          >
            Ver todo <ArrowRightIcon />
          </button>
        </div>
        {cats
          .filter((c) => c.kind === 'variable')
          .slice(0, 3)
          .map(row)}
      </section>
      {cats
        .filter((c) => c.kind === 'saving')
        .map((c) => (
          <button
            className="saving-strip"
            key={c.id}
            onClick={() => begin(c.id)}
          >
            <PieChartIcon />
            <span>
              <strong>
                Ahorro:{' '}
                <span>
                  {money(spent(c.id))} de {money(c.budget)}
                </span>
              </strong>
              <span className="track">
                <span
                  className="purple"
                  style={{
                    width:
                      Math.min(
                        100,
                        (spent(c.id) / Math.max(1, c.budget)) * 100,
                      ) + '%',
                  }}
                />
              </span>
            </span>
            <span className="saving-left">
              {spent(c.id) >= c.budget ? 'Meta cumplida' : 'Faltan'}
              <b>{money(Math.max(0, c.budget - spent(c.id)))}</b>
            </span>
          </button>
        ))}
      <button
        className="pending-line"
        onClick={() => go(financeViews.fixedPayments)}
      >
        Pagos fijos pendientes{' '}
        <b>
          {money(pending)} <ArrowRightIcon />
        </b>
      </button>
    </>
  );
}
