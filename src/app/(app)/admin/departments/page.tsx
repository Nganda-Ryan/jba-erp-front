import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { OrganizationDepartmentsTab } from "@/components/features/organization/OrganizationDepartmentsTab";
import { t } from "@/i18n/t";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

async function DepartmentsSettingsContent() {
  await requireRouteAccess("organizationWrite");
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
