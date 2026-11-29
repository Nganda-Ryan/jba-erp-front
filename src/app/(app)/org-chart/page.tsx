import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function OrgChartPage() {
  await requireRouteAccess("orgChartRead");
  return (
    <>
      <PageBreadcrumb pageTitle="Organigramme" />
      <ComingSoon
        title="4 directions et pôles"
        description="Arbre organisationnel. L’API org n’est pas encore exposée."
      />
    </>
  );
}
