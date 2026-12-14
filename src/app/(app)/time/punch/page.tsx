import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PointagePanel } from "@/components/features/time/PointagePanel";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

async function PunchKioskContent() {
  await requireCatalogPermission(CATALOG_PERMISSION.attendanceKiosk);
  return <PointagePanel />;
}

export default function PunchKioskPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("time.pointage.title")}
        pageDescription={t("time.pointage.description")}
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <PunchKioskContent />
      </Suspense>
    </>
  );
}
