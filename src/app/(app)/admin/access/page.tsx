import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { AdminAccessClient } from "@/components/features/admin/access/AdminAccessClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionAny } from "@/lib/rbac/require-catalog-permission";

async function AdminAccessContent() {
  await requireCatalogPermissionAny([
    CATALOG_PERMISSION.rolesRead,
    CATALOG_PERMISSION.accessReviewsRead,
    CATALOG_PERMISSION.policyManage,
  ]);
  return <AdminAccessClient />;
}

export default function AdminAccessPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Accès"
        showTrail={false}
        pageDescription="Consultez les accès et les règles qui déterminent quand une action est autorisée."
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <AdminAccessContent />
      </Suspense>
    </>
  );
}