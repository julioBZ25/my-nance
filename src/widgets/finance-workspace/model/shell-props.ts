import {
  type FinanceView,
  type FinanceTab,
  type NavigateFinance,
  type SelectFinanceTab,
} from '../../../shared/config/navigation';
import type { RefObject } from 'react';
export interface FinanceShellProps {
  configuredMonths: string[];
  personal: boolean;
  cloud: boolean;
  webNavigation: boolean;
  hasCurrentMonth: boolean;
  month: string;
  tab: FinanceTab;
  view: FinanceView;
  toast: string;
  undo: string | null;
  notice: string;
  fresh: boolean;
  mainRef: RefObject<HTMLElement | null>;
  step: number;
  go: NavigateFinance;
  back: () => void;
  resumeDraft: () => void;
  copyMonth: () => void;
  selectTab: SelectFinanceTab;
  startEmptyMonth: () => void;
  undoLastTransaction: () => void;
  hasDraft: boolean;
}
import type { WorkspaceContext } from './workspace-context';
export function createShellProps(context: WorkspaceContext): FinanceShellProps {
  return {
    configuredMonths: context.configuredMonths,
    personal: context.personal,
    cloud: context.cloud,
    webNavigation: context.webNavigation,
    hasCurrentMonth: context.hasCurrentMonth,
    month: context.navigation.month,
    tab: context.navigation.tab,
    view: context.navigation.view,
    toast: context.feedback.toast,
    undo: context.transactions.undo,
    notice: context.feedback.notice,
    fresh: context.budget.fresh,
    mainRef: context.navigation.mainRef,
    step: context.budget.step,
    go: context.navigation.go,
    back: context.navigation.back,
    resumeDraft: context.budget.resumeDraft,
    copyMonth: context.budget.copyMonth,
    selectTab: context.navigation.selectTab,
    startEmptyMonth: context.budget.startEmptyMonth,
    undoLastTransaction: context.transactions.undoLastTransaction,
    hasDraft: context.budget.hasDraft,
  };
}
