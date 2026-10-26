import {
  type FinanceView,
  type FinanceTab,
  financeViews,
  financeTabs,
} from '../../../shared/config/navigation';
import { useState, useRef, useEffect } from 'react';
import type { WorkspaceServices } from './workspace-services';
import { useKeyboard } from '../../../shared/ui/mobile';
export function useFinanceNavigation(
  initial: { month: string; view: FinanceView },
  onNavigate: () => void,
  routing?: WorkspaceServices['routing'],
) {
  const keyboard = useKeyboard();
  const [month, setMonth] = useState(initial.month);
  const [tab, setTab] = useState<FinanceTab>(
    () => routing?.read().tab || financeTabs.home,
  );
  const [view, setView] = useState<FinanceView>(() =>
    initial.view === financeViews.main
      ? routing?.read().view || financeViews.main
      : initial.view,
  );
  const [filter, setFilter] = useState('all');
  const mainRef = useRef<HTMLElement>(null);
  const draftReturn = useRef<FinanceView>(financeViews.budgetSetup);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const h = mainRef.current?.querySelector<HTMLElement>('h1');
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }, [view, step, tab, month]);
  function hideKeyboard() {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
    keyboard.hide();
  }
  useEffect(
    () =>
      routing?.subscribe(() => {
        hideKeyboard();
        const route = routing.read();
        setTab(route.tab);
        setView(route.view);
        setFilter('all');
        onNavigate();
      }),
    [routing],
  );
  function go(v: FinanceView) {
    hideKeyboard();
    setView(v);
    if (v === financeViews.settings) routing?.navigate(financeTabs.home, v);
    else if (v === financeViews.main) routing?.navigate(tab, v);
    onNavigate();
  }
  function back() {
    if (view === financeViews.budgetSetup) {
      if (step > 0) {
        hideKeyboard();
        setStep(step - 1);
      } else go(financeViews.budgetSituation);
    } else if (view === financeViews.budgetReview) {
      go(financeViews.budgetSetup);
      setStep(2);
    } else if (
      view === financeViews.budgetSituation ||
      view === financeViews.budgetEdit
    ) {
      draftReturn.current = view;
      go(financeViews.leaveBudget);
    } else go(financeViews.main);
  }
  function selectTab(label: FinanceTab) {
    hideKeyboard();
    routing?.navigate(label, financeViews.main);
    setTab(label);
    setView(financeViews.main);
    setFilter('all');
  }
  function openCategoryMovements(id: string) {
    routing?.navigate(financeTabs.movements, financeViews.main);
    setFilter(id);
    setTab(financeTabs.movements);
  }
  return {
    openCategoryMovements,
    month,
    setMonth,
    tab,
    setTab,
    view,
    setView,
    filter,
    setFilter,
    step,
    setStep,
    mainRef,
    draftReturn,
    hideKeyboard,
    go,
    back,
    selectTab,
  };
}
