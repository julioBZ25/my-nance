import {
  type FinanceView,
  isFinanceView,
} from '../../../shared/config/navigation';
import type { Cat } from '../../../entities/finance';
export type BudgetDraft = {
  month: string;
  mode: 'salary' | 'balance';
  income: string;
  step: number;
  draft: Cat[];
  catName: string;
  catValue: string;
  catKind?: 'fixed' | 'variable' | 'saving';
  balanceDate: string;
  rebase: boolean;
  fresh: boolean;
  view: FinanceView;
};
export const draftKey = 'mynance-budget-draft-v2';
export const readDraft = (): BudgetDraft | null => {
  try {
    const d = JSON.parse(localStorage.getItem(draftKey) || 'null');
    return d &&
      typeof d.month === 'string' &&
      Array.isArray(d.draft) &&
      isFinanceView(d.view) &&
      ['salary', 'balance'].includes(d.mode)
      ? d
      : null;
  } catch {
    return null;
  }
};

export function writeDraft(draft: BudgetDraft) {
  localStorage.setItem(draftKey, JSON.stringify(draft));
}
export function removeDraft() {
  localStorage.removeItem(draftKey);
}
export type BudgetDraftRepository = {
  read: () => BudgetDraft | null;
  write: (draft: BudgetDraft) => void;
  remove: () => void;
};
export const budgetDraftRepository: BudgetDraftRepository = {
  read: readDraft,
  write: writeDraft,
  remove: removeDraft,
};

export function createScopedDraftRepository(
  key: string,
  storage: Storage,
): BudgetDraftRepository {
  return {
    read() {
      try {
        const value = JSON.parse(storage.getItem(key) || 'null');
        return value &&
          typeof value.month === 'string' &&
          Array.isArray(value.draft) &&
          isFinanceView(value.view) &&
          ['salary', 'balance'].includes(value.mode)
          ? value
          : null;
      } catch {
        return null;
      }
    },
    write(draft) {
      storage.setItem(key, JSON.stringify(draft));
    },
    remove() {
      storage.removeItem(key);
    },
  };
}
