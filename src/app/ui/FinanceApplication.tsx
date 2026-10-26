import { FinancePage, type WorkspaceServices } from '../../pages/finance';
export default function FinanceApplication({
  services,
}: {
  services?: WorkspaceServices;
}) {
  return <FinancePage services={services} />;
}
