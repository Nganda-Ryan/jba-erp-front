import { Forbidden } from "@/components/common/Forbidden";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { hasServerSomeRole } from "@/lib/rbac/require-role";
import { USER_WRITE_ROLES } from "@/lib/rbac/roles";

import { AdminUsersClient } from "./AdminUsersClient";

export default async function AdminUsersPage() {
  if (!(await hasServerSomeRole(USER_WRITE_ROLES))) {
    return <Forbidden />;
  }

  return (
    <>
      <PageBreadcrumb
        pageTitle="Utilisateurs"
        pageDescription="Création, consultation et activation. Aligné sur POST/GET/PATCH /api/v1/users."
      />
      <AdminUsersClient />
    </>
  );
}
