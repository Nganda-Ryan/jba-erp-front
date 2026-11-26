import { ComingSoon } from "@/components/common/ComingSoon";
import { Forbidden } from "@/components/common/Forbidden";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { hasServerSomeRole } from "@/lib/rbac/require-role";
import { USER_WRITE_ROLES } from "@/lib/rbac/roles";

export default async function AdminOrganizationPage() {
  if (!(await hasServerSomeRole(USER_WRITE_ROLES))) {
    return <Forbidden />;
  }

  return (
    <>
      <PageBreadcrumb pageTitle="Organisation" />
      <ComingSoon
        title="Directions, pôles et rattachements"
        description="Console admin org. Contrats PUT /org non disponibles."
      />
    </>
  );
}
