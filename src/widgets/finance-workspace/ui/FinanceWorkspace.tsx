import { AsyncView } from '../../../shared/ui/async-view';
import { financeViews } from '../../../shared/config/navigation';
import type { WorkspaceServices } from '../model/workspace-services';
import type { FinanceViews } from '../model/finance-views';
import { useFinanceWorkspace } from '../model/use-finance-workspace';
import { FinanceLayout } from './FinanceLayout';
import { FinanceMainContent } from './FinanceMainContent';
import { FinanceFlowContent } from './FinanceFlowContent';
export function FinanceWorkspace({
  services,
  views,
}: {
  services?: WorkspaceServices;
  views: FinanceViews;
}) {
  const workspace = useFinanceWorkspace(services);
  return (
    <FinanceLayout shell={workspace.shell}>
      <AsyncView key={workspace.shell.view + workspace.shell.tab}>
        {workspace.shell.view === financeViews.main ? (
          <FinanceMainContent {...workspace} views={views} />
        ) : (
          <FinanceFlowContent {...workspace} views={views} />
        )}
      </AsyncView>
    </FinanceLayout>
  );
}
