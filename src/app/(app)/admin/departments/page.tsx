import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { OrganizationDepartmentsTab } from "@/components/features/organization/OrganizationDepartmentsTab";
import { t } from "@/i18n/t";
import { ORG_STRUCTURE_VIEW_PERMISSIONS } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionAny } from "@/lib/rbac/require-catalog-permission";

async function DepartmentsSettingsContent() {
  await requireCatalogPermissionAny([...ORG_STRUCTURE_VIEW_PERMISSIONS]);
  return <OrganizationDepartmentsTab />;
}

export default function AdminDepartmentsPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("org.chart.tabDepartments")}
        pageDescription={t("org.page.description")}
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <DepartmentsSettingsContent />
      </Suspense>
    </>
  );
}
