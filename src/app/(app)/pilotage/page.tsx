import { ComingSoon } from "@/components/common/ComingSoon";
import { Forbidden } from "@/components/common/Forbidden";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { hasServerSomeRole } from "@/lib/rbac/require-role";
import { PILOTAGE_ROLES } from "@/lib/rbac/roles";

export default async function PilotagePage() {
  if (!(await hasServerSomeRole(PILOTAGE_ROLES))) {
    return <Forbidden />;
  }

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
