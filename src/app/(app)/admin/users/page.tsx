import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

import { AdminUsersClient } from "./AdminUsersClient";

export default async function AdminUsersPage() {
  await requireRouteAccess("adminUsers");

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
