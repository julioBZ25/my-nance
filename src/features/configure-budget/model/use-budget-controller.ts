import {
  financeViews,
  financeTabs,
  isBudgetView,
} from '../../../shared/config/navigation';
import { useState, useRef, useEffect } from 'react';
import {
  type Cat,
  type Store,
  base,
  copyBudget,
  monthTotals,
} from '../../../entities/finance';
import { todayDate } from '../../../shared/lib';
import {
  budgetDraftRepository,
  type BudgetDraftRepository,
} from '../api/draft-storage';
import {
  validateBudget as validateBudgetValues,
  previewBudget,
  createBudgetCategory,
  updateCategoryBudget,
} from './budget-draft';
import { proposeBudget } from './propose-budget';
import type { BudgetNavigation, CommitFinance, FeedbackPort } from './ports';
import type { Month } from '../../../entities/finance';
type Dependencies = {
  data: Store;
  navigation: BudgetNavigation;
  selected: {
    current: Month;
    previousBudget: Month | undefined;
    totals: ReturnType<typeof monthTotals>;
  };
  commit: CommitFinance;
  feedback: FeedbackPort;
  onPrepare: () => void;
  repository?: BudgetDraftRepository;
};
export function useBudgetController({
  data,
  navigation,
  selected,
  commit,
  feedback,
  onPrepare,
  repository = budgetDraftRepository,
}: Dependencies) {
  const {
    month,
    view,
    step,
    setStep,
    setMonth,
    selectTab,
    go,
    hideKeyboard,
    draftReturn,
  } = navigation;
  const { current, previousBudget, totals } = selected;
  const { setError, setNotice, flash } = feedback;
  const [balanceDate, setBalanceDate] = useState(todayDate);
  const [rebase, setRebase] = useState(false);
  const [fresh, setFresh] = useState(false);
  const draftActive = useRef(false);
  const [catKind, setCatKind] = useState<'fixed' | 'variable' | 'saving'>(
    'variable',
  );
  const [mode, setMode] = useState<'salary' | 'balance'>('salary');
  const [income, setIncome] = useState('2941.86');
  const [draft, setDraft] = useState<Cat[]>(structuredClone(base));
  const [catName, setCatName] = useState('');
  const [catValue, setCatValue] = useState('');
  const values = { mode, income, draft, fresh, rebase, balanceDate };
  const budgetFunds =
    mode === 'salary'
      ? Number(income)
      : rebase
        ? Number(income)
        : totals.balance;
  const previewStore = previewBudget(data, month, values);
  const preview = monthTotals(previewStore, month);
  useEffect(() => {
    if (!draftActive.current || !isBudgetView(view)) return;
    try {
      repository.write({
        month,
        mode,
        income,
        step,
        draft,
        catName,
        catValue,
        catKind,
        balanceDate,
        rebase,
        fresh,
        view,
      });
    } catch {
      setNotice('No se pudo guardar el borrador. Mantén esta ventana abierta.');
    }
  }, [
    month,
    mode,
    income,
    step,
    draft,
    catName,
    catValue,
    catKind,
    balanceDate,
    rebase,
    fresh,
    view,
  ]);
  function prepareBudget(blank = false) {
    draftActive.current = true;
    setFresh(blank);
    setMode(
      blank ? 'salary' : current?.mode || previousBudget?.mode || 'salary',
    );
    setIncome(
      blank ? '0' : String(current?.income ?? previousBudget?.income ?? 0),
    );
    setRebase(blank || (!current && previousBudget?.mode !== 'balance'));
    setBalanceDate(todayDate().startsWith(month) ? todayDate() : month + '-01');
    setDraft(blank ? [] : structuredClone(current?.cats || []));
    setStep(0);
    setCatName('');
    setCatValue('');
    onPrepare();
  }
  function resumeDraft() {
    const d = repository.read();
    if (!d) {
      go(financeViews.main);
      return;
    }
    draftActive.current = true;
    setMonth(d.month);
    setMode(d.mode);
    setIncome(d.income);
    setStep(d.step);
    setDraft(d.draft);
    setCatName(d.catName || '');
    setCatValue(d.catValue || '');
    setCatKind(d.catKind || 'variable');
    setBalanceDate(d.balanceDate || todayDate());
    setRebase(!!d.rebase);
    setFresh(!!d.fresh);
    go(isBudgetView(d.view) ? d.view : financeViews.budgetSetup);
  }
  function clearDraft() {
    draftActive.current = false;
    try {
      repository.remove();
    } catch {
      setNotice('No se pudo borrar el borrador local.');
    }
  }
  async function saveBudget() {
    if (!validateBudget()) return;
    if (!(await commit(previewStore))) return;
    clearDraft();
    selectTab(financeTabs.home);
    flash('Tu presupuesto está listo.');
  }
  async function copyMonth() {
    const source =
      Object.keys(data.months)
        .filter((k) => k < month)
        .sort()
        .at(-1) || Object.keys(data.months).sort()[0];
    if (!source) return;
    if (
      !(await commit({
        ...data,
        months: { ...data.months, [month]: copyBudget(data.months[source]) },
      }))
    )
      return;
    flash('Presupuesto copiado. Revisa tus importes.');
  }
  function generateProposal() {
    const { categories, viable } = proposeBudget(draft, Number(income));
    setDraft(categories);
    setError('');
    flash(
      viable
        ? 'Propuesta 50/30/20: necesidades, deseos y ahorro. Revisa los importes.'
        : 'Tus pagos superan la referencia 50/30/20. Ajuste propio: 15% del restante a ahorro; el resto, 75% necesidades y 25% deseos. Puedes modificarlo.',
    );
  }
  function validateBudget() {
    const error = validateBudgetValues(values, month, totals.balance);
    setError(error || '');
    return !error;
  }
  function chooseMode(value: 'salary' | 'balance') {
    setMode(value);
    setIncome(
      fresh
        ? '0'
        : value === 'salary'
          ? String(current?.income || previousBudget?.income || 0)
          : String(Math.max(0, totals.balance)),
    );
    setRebase(
      value === 'balance' &&
        (fresh ||
          (current
            ? current.mode !== 'balance'
            : previousBudget?.mode !== 'balance')),
    );
  }
  function updateStartingBalance() {
    setRebase(true);
    setIncome(String(Math.max(0, totals.balance)));
  }
  function changeCategoryBudget(id: string, value: string) {
    setDraft(updateCategoryBudget(draft, id, value));
  }
  function removeDraftCategory(id: string) {
    setDraft(draft.filter((c) => c.id !== id));
  }
  function addDraftCategory() {
    const result = createBudgetCategory(
      catName,
      catValue,
      view === financeViews.budgetSetup && step === 1 ? 'fixed' : catKind,
    );
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setDraft([...draft, result.category]);
    setCatName('');
    setCatValue('');
    setError('');
  }
  function continueBudget() {
    if (!validateBudget()) return;
    if (view === financeViews.budgetSetup && step < 2) {
      hideKeyboard();
      setStep(step + 1);
      return;
    }
    go(financeViews.budgetReview);
  }
  function startSetup() {
    setStep(0);
    go(financeViews.budgetSetup);
  }
  function changeSituation() {
    prepareBudget();
    go(financeViews.budgetSituation);
  }
  function startEmptyMonth() {
    prepareBudget();
    setDraft([]);
    go(financeViews.budgetSituation);
  }
  function startPersonalConfiguration() {
    prepareBudget(true);
    go(financeViews.budgetSituation);
  }
  function editExistingBudget() {
    prepareBudget();
    go(financeViews.budgetEdit);
  }
  function editDraftDistribution() {
    setStep(2);
    go(financeViews.budgetSetup);
  }
  function continueEditing() {
    if (draftReturn.current === financeViews.draftResume) resumeDraft();
    else go(draftReturn.current);
  }
  function keepDraftAndLeave() {
    draftActive.current = false;
    go(financeViews.main);
  }
  function discardBudgetChanges() {
    clearDraft();
    go(financeViews.main);
  }
  function requestDraftDiscard() {
    draftReturn.current = financeViews.draftResume;
    go(financeViews.leaveBudget);
  }
  const includedMovements = fresh
    ? 0
    : data.tx.filter((t) => t.date <= balanceDate).length;
  const hasDraft = !!repository.read();
  return {
    includedMovements,
    balanceDate,
    setBalanceDate,
    rebase,
    fresh,
    catKind,
    setCatKind,
    mode,
    income,
    setIncome,
    step,
    draft,
    catName,
    setCatName,
    catValue,
    setCatValue,
    budgetFunds,
    preview,
    hasDraft,
    prepareBudget,
    resumeDraft,
    clearDraft,
    saveBudget,
    copyMonth,
    generateProposal,
    chooseMode,
    updateStartingBalance,
    changeCategoryBudget,
    removeDraftCategory,
    addDraftCategory,
    continueBudget,
    startSetup,
    changeSituation,
    startEmptyMonth,
    startPersonalConfiguration,
    editExistingBudget,
    editDraftDistribution,
    continueEditing,
    keepDraftAndLeave,
    discardBudgetChanges,
    requestDraftDiscard,
  };
}
