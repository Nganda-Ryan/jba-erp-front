import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function LeavePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const tab = params.tab ?? "mine";
  if (tab === "pending") await requireRouteAccess("leavePending");
  else if (tab === "all") await requireRouteAccess("leaveAll");
  else await requireRouteAccess("leaveMine");

  return (
    <>
      <PageBreadcrumb pageTitle="Congés" />
      <ComingSoon
        title="Demandes de congé"
        description="Onglets Mes demandes, À décider et Toutes (RBAC ERP-38)."
      />
    </>
  );
}