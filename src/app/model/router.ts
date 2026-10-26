import {
  appPaths,
  financeTabs,
  financeViews,
  type AppPath,
  type FinanceTab,
  type FinanceView,
} from '../../shared/config/navigation';
import type { WorkspaceServices } from '../../widgets/finance-workspace';
type PrivateRoute = { access: 'private'; tab: FinanceTab; view: FinanceView };
type AppRoute = { access: 'public' } | PrivateRoute;
export const routes = {
  [appPaths.login]: { access: 'public' },
  [appPaths.home]: {
    access: 'private',
    tab: financeTabs.home,
    view: financeViews.main,
  },
  [appPaths.movements]: {
    access: 'private',
    tab: financeTabs.movements,
    view: financeViews.main,
  },
  [appPaths.budget]: {
    access: 'private',
    tab: financeTabs.budget,
    view: financeViews.main,
  },
  [appPaths.settings]: {
    access: 'private',
    tab: financeTabs.home,
    view: financeViews.settings,
  },
} satisfies Record<AppPath, AppRoute>;
function getRoute(path: string): AppRoute | undefined {
  return Object.hasOwn(routes, path) ? routes[path as AppPath] : undefined;
}
const listeners = new Set<() => void>();
export function subscribeRoute(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('popstate', listener);
  };
}
export const currentPath = () => window.location.pathname;
export function navigate(path: AppPath, replace = false) {
  if (currentPath() === path) return;
  window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
  listeners.forEach((listener) => listener());
}
export function isPrivateRoute(
  path: string,
): path is Exclude<AppPath, typeof appPaths.login> {
  return getRoute(path)?.access === 'private';
}
export const isLoginRoute = (path: string) => path === appPaths.login;
export function rememberDestination(path: string) {
  if (isPrivateRoute(path)) sessionStorage.setItem('mynance:return-to', path);
}
export function consumeDestination() {
  const path = sessionStorage.getItem('mynance:return-to') || appPaths.home;
  sessionStorage.removeItem('mynance:return-to');
  return isPrivateRoute(path) ? path : appPaths.home;
}
export const financeRouting: NonNullable<WorkspaceServices['routing']> = {
  read() {
    const route = getRoute(currentPath());
    return route?.access === 'private' ? route : routes[appPaths.home];
  },
  subscribe: subscribeRoute,
  navigate(tab, view) {
    for (const path of Object.values(appPaths)) {
      const route = getRoute(path);
      if (
        route?.access === 'private' &&
        route.tab === tab &&
        route.view === view
      ) {
        navigate(path);
        return;
      }
    }
  },
};
