import { lazy } from 'react';
import {
  FinanceWorkspace,
  type WorkspaceServices,
  type FinanceViews,
} from '../../widgets/finance-workspace';
const HomePage = lazy(() =>
  import('../../pages/home').then((module) => ({ default: module.HomePage })),
);
const MovementsPage = lazy(() =>
  import('../../pages/movements').then((module) => ({
    default: module.MovementsPage,
  })),
);
const BudgetPage = lazy(() =>
  import('../../pages/budget').then((module) => ({
    default: module.BudgetPage,
  })),
);
const SettingsPage = lazy(() =>
  import('../../pages/settings').then((module) => ({
    default: module.SettingsPage,
  })),
);

const views: FinanceViews = {
  HomePage,
  MovementsPage,
  BudgetPage,
  SettingsPage,
};
export default function FinanceApplication({
  services,
}: {
  services?: WorkspaceServices;
}) {
  return <FinanceWorkspace services={services} views={views} />;
}
