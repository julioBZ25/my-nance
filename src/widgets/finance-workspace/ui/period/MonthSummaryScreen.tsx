import type { MonthSummary } from '../../../../entities/finance';
import { money, monthName, shiftMonth } from '../../../../shared/lib';
export interface MonthSummaryScreenProps {
  summary: MonthSummary;
  isPastMonth: boolean;
  nextMonthConfigured: boolean;
  prepareNextMonth: () => void;
}

const sections = [
  { kind: 'variable', title: 'Gastos variables' },
  { kind: 'fixed', title: 'Pagos fijos' },
  { kind: 'saving', title: 'Ahorro' },
] as const;

export function MonthSummaryScreen(props: MonthSummaryScreenProps) {
  const { summary, isPastMonth, nextMonthConfigured, prepareNextMonth } = props;
  const { totals } = summary;
  return (
    <>
      <div className="page-heading">
        <h1>Resumen de {monthName(summary.month)}</h1>
        <p>
          {summary.previous
            ? 'Comparado con ' + monthName(summary.previous) + '.'
            : 'Aún no hay un mes anterior para comparar.'}
        </p>
      </div>
      <section className="budget-summary-card">
        <div className="income-summary">
          <span>Ingresos adicionales</span>
          <b>{money(totals.additional)}</b>
        </div>
        <div className="income-summary">
          <span>Gastos registrados</span>
          <b>{money(totals.expenses)}</b>
        </div>
        <div className="income-summary">
          <span>Aportes de ahorro</span>
          <b>{money(totals.savings)}</b>
        </div>
        <div className="allocation">
          <span>Saldo actual</span>
          <strong className={totals.currentBalance < 0 ? 'negative' : ''}>
            {money(totals.currentBalance)}
          </strong>
        </div>
      </section>
      {sections.map(({ kind, title }) => {
        const items = summary.categories.filter((c) => c.kind === kind);
        if (!items.length) return null;
        return (
          <section key={kind}>
            <div className="section-heading">
              <h2>{title}</h2>
            </div>
            {items.map((c) => (
              <div className="summary-row" key={c.id}>
                <span className="cat-title">
                  {c.name}
                  <b>
                    {money(c.spent)} de {money(c.budget)}
                  </b>
                </span>
                <span className="track">
                  <span
                    className={c.spent > c.budget ? 'red' : 'purple'}
                    style={{
                      width:
                        Math.min(
                          100,
                          c.budget ? (c.spent / c.budget) * 100 : 0,
                        ) + '%',
                    }}
                  />
                </span>
                {c.previousSpent !== null && (
                  <small className="summary-change">
                    {c.change === null
                      ? c.spent > 0
                        ? 'Sin gasto el mes anterior'
                        : 'Sin gasto en ambos meses'
                      : (c.change > 0 ? '+' : '') +
                        c.change +
                        '% vs. el mes anterior'}
                  </small>
                )}
              </div>
            ))}
          </section>
        );
      })}
      {isPastMonth && !nextMonthConfigured && (
        <button className="primary" onClick={prepareNextMonth}>
          Preparar {monthName(shiftMonth(summary.month, 1))}
        </button>
      )}
    </>
  );
}
