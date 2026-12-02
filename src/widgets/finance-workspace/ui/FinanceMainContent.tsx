import { financeViews, financeTabs } from '../../../shared/config/navigation';
import {
  PieChartIcon,
  PersonIcon,
  ChevronDownIcon,
} from '@radix-ui/react-icons';
import { monthTitle } from '../../../shared/lib';
import type { FinanceShellProps } from '../model/shell-props';
import type { ScreenProps } from '../model/workspace-props';
import type { FinanceViews } from '../model/finance-views';
export function FinanceMainContent({
  shell,
  screens,
  views,
}: {
  shell: FinanceShellProps;
  screens: ScreenProps;
  views: FinanceViews;
}) {
  const { HomePage, MovementsPage, BudgetPage } = views;
  const {
    month,
    tab,
    hasDraft,
    resumeDraft,
    hasCurrentMonth,
    configuredMonths,
    copyMonth,
    startEmptyMonth,
    go,
  } = shell;
  return (
    <>
      <header className="brand">
        <span>My-nance</span>
        <button
          aria-label="Mi cuenta"
          className="account"
          onClick={() => go(financeViews.settings)}
        >
          <PersonIcon />
        </button>
      </header>
      <button className="month" onClick={() => go(financeViews.monthPicker)}>
        {monthTitle(month)}
        <ChevronDownIcon />
      </button>
      {hasDraft && (
        <button className="secondary" onClick={resumeDraft}>
          Retomar borrador de presupuesto
        </button>
      )}
      {!hasCurrentMonth ? (
        <section className="empty">
          <PieChartIcon />
          <h1>
            Un nuevo mes,
            <br />
            tu mismo rumbo.
          </h1>
          <p>
            {configuredMonths.length
              ? 'Se copiarán solo tus categorías y límites. El saldo actual continúa; el saldo inicial y los movimientos no vuelven a sumarse.'
              : 'Prepara tu primer presupuesto. Puedes retomar tu borrador cuando quieras.'}
          </p>
          {configuredMonths.length > 0 && (
            <button className="primary" onClick={copyMonth}>
              Copiar presupuesto anterior
            </button>
          )}
          <button className="secondary" onClick={startEmptyMonth}>
            Preparar desde cero
          </button>
        </section>
      ) : (
        <>
          {tab === financeTabs.home && <HomePage {...screens.HomePage} />}
          {tab === financeTabs.movements && (
            <MovementsPage {...screens.MovementsPage} />
          )}
          {tab === financeTabs.budget && <BudgetPage {...screens.BudgetPage} />}
        </>
      )}
    </>
  );
}
