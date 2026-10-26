import type { WorkspaceServices } from '../model/workspace-services';
import {
  HomeIcon,
  ReaderIcon,
  PieChartIcon,
  PersonIcon,
  ChevronDownIcon,
  ArrowLeftIcon,
  CheckIcon,
} from '@radix-ui/react-icons';
import { MobileScroll } from '../../../shared/ui/mobile';

import { monthName } from '../../../shared/lib';

import { useFinanceWorkspace } from '../model/useFinanceWorkspace';
import { ResetDemoScreen } from './ResetDemoScreen';
import { ProfileScreen } from './ProfileScreen';
import { BalanceBreakdownScreen } from './BalanceBreakdownScreen';
import { LeaveBudgetScreen } from './LeaveBudgetScreen';
import { DraftResumeScreen } from './DraftResumeScreen';
import { PersonalStartScreen } from './PersonalStartScreen';
import { WelcomeScreen } from './WelcomeScreen';
import { BudgetReviewScreen } from './BudgetReviewScreen';
import { BudgetSetupScreen } from './BudgetSetupScreen';
import { SituationScreen } from './SituationScreen';
import { FixedPaymentsScreen } from './FixedPaymentsScreen';
import { MonthPickerScreen } from './MonthPickerScreen';
import { DeleteTransactionScreen } from './DeleteTransactionScreen';
import { TransactionScreen } from './TransactionScreen';
import { BudgetScreen } from './BudgetScreen';
import { MovementsScreen } from './MovementsScreen';
import { HomeScreen } from './HomeScreen';
export function FinancePage({ services }: { services?: WorkspaceServices }) {
  const { shell, screens } = useFinanceWorkspace(services);
  const {
    personal,
    cloud,
    configuredMonths,
    month,
    tab,
    view,
    toast,
    undo,
    notice,
    fresh,
    mainRef,
    step,
    hasCurrentMonth,
    go,
    back,
    resumeDraft,
    copyMonth,
    selectTab,
    startEmptyMonth,
    undoLastTransaction,
    hasDraft,
  } = shell;
  return (
    <div className="menance">
      <MobileScroll
        key={view + '-' + step + '-' + tab + '-' + month}
        className="app-screen"
      >
        <main ref={mainRef} className="me-content">
          {view === 'main' ? (
            <>
              <header className="brand">
                <span>My-nance</span>
                <button
                  aria-label="Mi cuenta"
                  className="account"
                  onClick={() => go('profile')}
                >
                  <PersonIcon />
                </button>
              </header>
              <button className="month" onClick={() => go('months')}>
                {monthName(month)}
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
                      ? 'Se copiarán solo tus categorías y límites. El saldo restante continúa; el saldo inicial y los movimientos no vuelven a sumarse.'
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
                  {tab === 'Inicio' && <HomeScreen {...screens.HomeScreen} />}
                  {tab === 'Movimientos' && (
                    <MovementsScreen {...screens.MovementsScreen} />
                  )}
                  {tab === 'Presupuesto' && (
                    <BudgetScreen {...screens.BudgetScreen} />
                  )}
                </>
              )}
            </>
          ) : (
            <>
              <header className="sub-header">
                <button aria-label="Volver" onClick={back}>
                  <ArrowLeftIcon />
                </button>
                <span>My-nance</span>
              </header>
              {view === 'register' && (
                <TransactionScreen {...screens.TransactionScreen} />
              )}
              {view === 'delete' && (
                <DeleteTransactionScreen {...screens.DeleteTransactionScreen} />
              )}
              {view === 'months' && (
                <MonthPickerScreen {...screens.MonthPickerScreen} />
              )}
              {view === 'fixed' && (
                <FixedPaymentsScreen {...screens.FixedPaymentsScreen} />
              )}
              {view === 'situation' && (
                <SituationScreen {...screens.SituationScreen} />
              )}
              {(view === 'setup' || view === 'editbudget') && (
                <BudgetSetupScreen {...screens.BudgetSetupScreen} />
              )}
              {view === 'reviewbudget' && (
                <BudgetReviewScreen {...screens.BudgetReviewScreen} />
              )}
              {view === 'welcome' && (
                <WelcomeScreen {...screens.WelcomeScreen} />
              )}
              {view === 'startpersonal' && (
                <PersonalStartScreen {...screens.PersonalStartScreen} />
              )}
              {view === 'draftresume' && (
                <DraftResumeScreen {...screens.DraftResumeScreen} />
              )}
              {view === 'leavebudget' && (
                <LeaveBudgetScreen {...screens.LeaveBudgetScreen} />
              )}
              {view === 'breakdown' && (
                <BalanceBreakdownScreen {...screens.BalanceBreakdownScreen} />
              )}
              {view === 'profile' && (
                <ProfileScreen {...screens.ProfileScreen} />
              )}
              {view === 'reset' && (
                <ResetDemoScreen {...screens.ResetDemoScreen} />
              )}
            </>
          )}
          {notice && (
            <p role="alert" className="error">
              {notice}
            </p>
          )}
          <p className="demo-footer">
            {fresh &&
            ['situation', 'setup', 'editbudget', 'reviewbudget'].includes(view)
              ? 'Configuración sin guardar'
              : cloud
                ? 'Cuenta en la nube · revisa el estado de sincronización'
                : personal
                  ? 'Guardado en este navegador'
                  : 'Vista previa · datos de demostración'}
          </p>
        </main>
      </MobileScroll>
      {view === 'main' && (
        <nav className="bottom-nav">
          {[
            ['Inicio', HomeIcon],
            ['Movimientos', ReaderIcon],
            ['Presupuesto', PieChartIcon],
          ].map(([label, I]) => {
            const C = I as typeof HomeIcon;
            return (
              <button
                className={tab === label ? 'active' : ''}
                onClick={() => selectTab(label as string)}
                key={label as string}
              >
                <C />
                <span>{label as string}</span>
              </button>
            );
          })}
        </nav>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckIcon />
          <span>{toast}</span>
          {undo && <button onClick={undoLastTransaction}>Deshacer</button>}
        </div>
      )}
    </div>
  );
}
