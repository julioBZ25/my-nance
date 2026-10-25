import { useState, useRef, useEffect } from 'react';
import { useKeyboard } from '../../../shared/ui/mobile';
export function useFinanceNavigation(
  initial: { month: string; view: string },
  onNavigate: () => void,
) {
  const keyboard = useKeyboard();
  const [month, setMonth] = useState(initial.month);
  const [tab, setTab] = useState('Inicio');
  const [view, setView] = useState(initial.view);
  const [filter, setFilter] = useState('all');
  const mainRef = useRef<HTMLElement>(null);
  const draftReturn = useRef('setup');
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
  function go(v: string) {
    hideKeyboard();
    setView(v);
    onNavigate();
  }
  function back() {
    if (view === 'setup') {
      if (step > 0) {
        hideKeyboard();
        setStep(step - 1);
      } else go('situation');
    } else if (view === 'reviewbudget') {
      go('setup');
      setStep(2);
    } else if (['situation', 'editbudget'].includes(view)) {
      draftReturn.current = view;
      go('leavebudget');
    } else go('main');
  }
  function selectTab(label: string) {
    hideKeyboard();
    setTab(label);
    setView('main');
    setFilter('all');
  }
  function openCategoryMovements(id: string) {
    setFilter(id);
    setTab('Movimientos');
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
