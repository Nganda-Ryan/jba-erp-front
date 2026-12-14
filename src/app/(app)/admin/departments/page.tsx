import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogPageFallback, CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { OrganizationDepartmentsTab } from "@/components/features/organization/OrganizationDepartmentsTab";
import { t } from "@/i18n/t";
import { ORG_STRUCTURE_VIEW_PERMISSIONS } from "@/lib/rbac/catalog-permission-codes";

export default function AdminDepartmentsPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("org.chart.tabDepartments")}
        pageDescription={t("org.page.description")}
      />
      <CatalogReadGate anyOf={ORG_STRUCTURE_VIEW_PERMISSIONS}>
        <Suspense fallback={<CatalogPageFallback />}>
          <OrganizationDepartmentsTab />
        </Suspense>
      </CatalogReadGate>
    </>
  );
}
