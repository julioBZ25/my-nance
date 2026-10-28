import {
  appPaths,
  financeTabs,
  type FinanceTab,
} from '../../../shared/config/navigation';
import {
  HomeIcon,
  ReaderIcon,
  PieChartIcon,
  PersonIcon,
} from '@radix-ui/react-icons';
const links = [
  { label: financeTabs.home, href: appPaths.home, Icon: HomeIcon },
  { label: financeTabs.movements, href: appPaths.movements, Icon: ReaderIcon },
  { label: financeTabs.budget, href: appPaths.budget, Icon: PieChartIcon },
];
export function WebNavbar({
  active,
  select,
  settings,
  openSettings,
}: {
  active?: FinanceTab;
  select: (tab: FinanceTab) => void;
  settings: boolean;
  openSettings: () => void;
}) {
  return (
    <header className="web-navbar">
      <a
        className="web-wordmark"
        href={appPaths.home}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          event.preventDefault();
          select(financeTabs.home);
        }}
      >
        My-nance<span>Finanzas personales</span>
      </a>
      <nav aria-label="Navegación principal">
        {links.map(({ label, href, Icon }) => (
          <a
            key={href}
            href={href}
            aria-current={active === label ? 'page' : undefined}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              select(label);
            }}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
      </nav>
      <a
        className="web-account"
        href={appPaths.settings}
        aria-label="Mi cuenta"
        aria-current={settings ? 'page' : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
            return;
          event.preventDefault();
          openSettings();
        }}
      >
        <PersonIcon aria-hidden="true" />
      </a>
    </header>
  );
}
