import { Suspense } from "react";
import { redirect } from "next/navigation";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

async function AdminRolesRedirect() {
  await requireCatalogPermission(CATALOG_PERMISSION.rolesRead);
  redirect("/admin/access?tab=roles");
}

export default function AdminRolesPage() {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <AdminRolesRedirect />
    </Suspense>
  );
}
