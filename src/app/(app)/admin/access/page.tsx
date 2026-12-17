import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogPageFallback, CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { AdminAccessClient } from "@/components/features/admin/access/AdminAccessClient";
import { AdminAccessRoleGate } from "@/components/features/admin/access/AdminAccessRoleGate";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

const ACCESS_PAGE_PERMISSIONS = [
  CATALOG_PERMISSION.rolesRead,
  CATALOG_PERMISSION.accessReviewsRead,
  CATALOG_PERMISSION.policyManage,
] as const;

export default function AdminAccessPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Accès"
        showTrail={false}
        pageDescription="Consultez les accès et les règles qui déterminent quand une action est autorisée."
      />
      <AdminAccessRoleGate>
        <CatalogReadGate anyOf={ACCESS_PAGE_PERMISSIONS}>
          <Suspense fallback={<CatalogPageFallback />}>
            <AdminAccessClient />
          </Suspense>
        </CatalogReadGate>
      </AdminAccessRoleGate>
    </>
  );
}
