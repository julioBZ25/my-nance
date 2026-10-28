import {
  financeViews,
  financeTabs,
  isBudgetView,
} from '../../../shared/config/navigation';
import { WebNavbar } from './WebNavbar';
import type { PropsWithChildren } from 'react';
import {
  HomeIcon,
  ReaderIcon,
  PieChartIcon,
  CheckIcon,
} from '@radix-ui/react-icons';
import { MobileScroll } from '../../../shared/ui/mobile';
import type { FinanceShellProps } from '../model/shell-props';
export function FinanceLayout({
  shell,
  children,
}: PropsWithChildren<{ shell: FinanceShellProps }>) {
  const {
    personal,
    cloud,
    month,
    tab,
    view,
    toast,
    undo,
    notice,
    fresh,
    mainRef,
    step,
    selectTab,
    undoLastTransaction,
  } = shell;
  return (
    <div className={shell.webNavigation ? 'menance web-workspace' : 'menance'}>
      {shell.webNavigation &&
        (view === financeViews.main || view === financeViews.settings) && (
          <WebNavbar
            active={view === financeViews.main ? tab : undefined}
            select={selectTab}
            settings={view === financeViews.settings}
            openSettings={() => shell.go(financeViews.settings)}
          />
        )}
      <MobileScroll
        key={view + '-' + step + '-' + tab + '-' + month}
        className="app-screen"
      >
        <main ref={mainRef} className="me-content">
          {children}
          {notice && (
            <p role="alert" className="error">
              {notice}
            </p>
          )}
          {!shell.webNavigation && (
            <p className="demo-footer">
              {fresh && isBudgetView(view)
                ? 'Configuración sin guardar'
                : cloud
                  ? 'Cuenta en la nube · revisa el estado de sincronización'
                  : personal
                    ? 'Guardado en este navegador'
                    : 'Vista previa · datos de demostración'}
            </p>
          )}
        </main>
      </MobileScroll>
      {!shell.webNavigation && view === financeViews.main && (
        <nav className="bottom-nav">
          {[
            { label: financeTabs.home, Icon: HomeIcon },
            { label: financeTabs.movements, Icon: ReaderIcon },
            { label: financeTabs.budget, Icon: PieChartIcon },
          ].map(({ label, Icon }) => (
            <button
              className={tab === label ? 'active' : ''}
              onClick={() => selectTab(label)}
              key={label}
            >
              <Icon />
              <span>{label}</span>
            </button>
          ))}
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
