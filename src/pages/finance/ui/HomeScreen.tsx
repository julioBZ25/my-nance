import { PieChartIcon, PlusIcon, ArrowRightIcon } from '@radix-ui/react-icons';
import { money, todayDate } from '../../../shared/lib';
import type { HomeScreenProps } from '../model/screen-contracts';
import {
  createCategoryRenderer,
  createTransactionRenderer,
} from './createFinanceRenderers';
export function HomeScreen(props: HomeScreenProps) {
  const {
    month,
    cats,
    totals,
    pending,
    available,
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
        <div className={'balance-number ' + (available < 0 ? 'negative' : '')}>
          {money(available)}
        </div>
        <p>
          {balanceMode
            ? 'Disponible este mes después de pagos pendientes y ahorro.'
            : 'Disponible después de pagos pendientes y ahorro.'}
        </p>
        <button className="text-btn" onClick={() => go('breakdown')}>
          Ver cómo se calcula
        </button>
        {totals.shortfall > 0 && (
          <p className="funding-warning" role="status">
            Faltan {money(totals.shortfall)} para cubrir el plan del mes. Tus
            compromisos siguen registrados.
          </p>
        )}
        {balanceMode && (
          <div className="income-summary remaining-balance">
            <span>Saldo restante</span>
            <b>{money(totals.balance)}</b>
          </div>
        )}
        <button className="primary" onClick={() => begin()}>
          <PlusIcon />
          Registrar gasto
        </button>
        <button className="secondary" onClick={() => begin('income')}>
          <PlusIcon />
          Registrar ingreso adicional
        </button>
      </section>
      <section className="today">
        <div className="section-heading">
          <h2>
            {todayDate().startsWith(month)
              ? 'Hoy, ' +
                new Date().toLocaleDateString('es-PE', {
                  day: 'numeric',
                  month: 'long',
                })
              : 'Sin movimientos de hoy en este mes'}
          </h2>
          <span>
            Total: <b>{money(today.reduce((s, t) => s + t.amount, 0))}</b>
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
          <button className="text-btn" onClick={() => setTab('Presupuesto')}>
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
      <button className="pending-line" onClick={() => go('fixed')}>
        Pagos pendientes{' '}
        <b>
          {money(pending)} <ArrowRightIcon />
        </b>
      </button>
    </>
  );
}
