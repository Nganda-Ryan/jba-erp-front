import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function PilotagePage() {
  await requireRouteAccess("pilotage");

  return (
    <>
      <PageBreadcrumb pageTitle="Pilotage Direction" />
      <ComingSoon
        title="Comité du lundi et 16 KPIs"
        description="Cockpit direction. API GET /api/v1/pilotage/dashboard non disponible."
      />
    </>
  );
}
